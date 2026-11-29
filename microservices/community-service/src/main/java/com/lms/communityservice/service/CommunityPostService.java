package com.lms.communityservice.service;

import com.lms.communityservice.client.UserClient;
import com.lms.communityservice.client.AdminClient;
import com.lms.communityservice.client.NotificationClient;
import com.lms.communityservice.dto.*;
import com.lms.communityservice.model.*;
import com.lms.communityservice.repository.*;
import com.lms.communityservice.dto.LMSNotificationEvent;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CommunityPostService {

    @Autowired
    private CommunityPostRepository postRepository;

    @Autowired
    private PostLikeRepository likeRepository;

    @Autowired
    private CommunityCommentRepository commentRepository;

    @Autowired
    private UserClient userClient;

    @Autowired
    private AdminClient adminClient;

    @Autowired
    private NotificationClient notificationClient;

    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    private String getInitials(String name) {
        if (name == null || name.trim().isEmpty())
            return "U";
        String[] parts = name.trim().split("\\s+");
        if (parts.length == 1)
            return parts[0].substring(0, Math.min(2, parts[0].length())).toUpperCase();
        return (parts[0].substring(0, 1) + parts[1].substring(0, 1)).toUpperCase();
    }

    private String getRandomAvatarColor() {
        String[] colors = { "bg-purple-500", "bg-teal-500", "bg-pink-500", "bg-blue-500", "bg-orange-400" };
        int index = (int) (Math.random() * colors.length);
        return colors[index];
    }

    private void resolveUserMetadata(String id, java.util.function.Consumer<String> nameSetter,
            java.util.function.Consumer<String> avatarSetter, java.util.function.Consumer<String> roleSetter) {
        if (id == null)
            return;

        boolean isNumeric = id.chars().allMatch(Character::isDigit);
        if (isNumeric) {
            try {
                UserResponse user = userClient.getUserById(Long.parseLong(id));
                if (user != null) {
                    if (nameSetter != null)
                        nameSetter.accept(user.getName());
                    if (avatarSetter != null)
                        avatarSetter.accept(user.getProfilePictureUrl() != null ? user.getProfilePictureUrl() : "");
                    if (roleSetter != null)
                        roleSetter.accept("Student");
                }
            } catch (Exception e) {
                System.err.println("❌ Error fetching user metadata via Feign for ID: " + id);
                e.printStackTrace();
                if (nameSetter != null)
                    nameSetter.accept("Student " + id);
                if (roleSetter != null)
                    roleSetter.accept("Student");
            }
        } else {
            try {
                AdminDTO admin = adminClient.getAdminByIdInternal(id);
                if (admin != null) {
                    if (nameSetter != null)
                        nameSetter.accept(admin.getName());
                    if (avatarSetter != null)
                        avatarSetter.accept(
                                "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop");
                    if (roleSetter != null)
                        roleSetter.accept("Admin");
                }
            } catch (Exception e) {
                System.err.println("❌ Error fetching admin metadata via Feign for ID: " + id);
                e.printStackTrace();
                if (nameSetter != null)
                    nameSetter.accept("Admin " + id);
                if (roleSetter != null)
                    roleSetter.accept("Admin");
            }
        }
    }

    @Transactional
    public CommunityPost createPost(PostRequest request, String userId, String organizationId) {
        CommunityPost post = new CommunityPost();
        post.setContent(request.getContent());
        post.setCreatedById(userId);
        post.setOrganizationId(organizationId);
        post.setFileUrl(request.getFileUrl());
        post.setFileType(request.getFileType());
        post.setFileName(request.getFileName());
        post.setLinkUrl(request.getLinkUrl());
        post.setLinkTitle(request.getLinkTitle());
        post.setLikesCount(0);
        post.setCommentsCount(0);
        post.setIsPinned(false);

        post.setCreatedByName("User " + userId);
        post.setCreatedByInitials("U");
        post.setAvatarColor(getRandomAvatarColor());
        post.setDepartment("General");
        post.setSemester("");

        resolveUserMetadata(
                userId,
                post::setCreatedByName,
                url -> {
                },
                role -> {
                });
        post.setCreatedByInitials(getInitials(post.getCreatedByName()));

        boolean isNumeric = userId.chars().allMatch(Character::isDigit);
        if (isNumeric) {
            try {
                UserResponse user = userClient.getUserById(Long.parseLong(userId));
                if (user != null) {
                    post.setDepartment(user.getDepartment() != null ? user.getDepartment() : "General");
                    post.setSemester(user.getSemester() != null ? user.getSemester() : "");
                }
            } catch (Exception e) {
                // Ignore
            }
        }

        CommunityPost savedPost = postRepository.save(post);

        if (!isNumeric) {
            try {
                LMSNotificationEvent event = LMSNotificationEvent.builder()
                        .eventType("ANNOUNCEMENT_CREATED")
                        .referenceId(savedPost.getId())
                        .title("Message by Admin")
                        .message((savedPost.getContent() != null && savedPost.getContent().length() > 50
                                ? savedPost.getContent().substring(0, 50) + "..."
                                : savedPost.getContent()))
                        .courseId(organizationId)
                        .redirectUrl("/student/community")
                        .createdAt(java.time.LocalDateTime.now())
                        .build();
                String eventJson = objectMapper.writeValueAsString(event);
                kafkaTemplate.send("community-events", eventJson);
            } catch (Exception e) {
                System.err.println("Failed to send admin community post Kafka event: " + e.getMessage());
            }
        }

        return savedPost;
    }

    @Transactional(readOnly = true)
    public List<FeedPostResponse> getFeed(String organizationId, String search, String currentUserId) {
        List<CommunityPost> posts;
        if (search != null && !search.trim().isEmpty()) {
            posts = postRepository.findByOrganizationIdAndContentContainingIgnoreCaseOrderByIsPinnedDescCreatedAtDesc(
                    organizationId, search);
        } else {
            posts = postRepository.findByOrganizationIdOrderByIsPinnedDescCreatedAtDesc(organizationId);
        }

        return posts.stream().map(post -> {
            FeedPostResponse resp = new FeedPostResponse();
            resp.setId(post.getId());
            resp.setContent(post.getContent());
            resp.setCreatedById(post.getCreatedById());
            resp.setCreatedByName(post.getCreatedByName());
            resp.setCreatedByInitials(post.getCreatedByInitials());
            resp.setAvatarColor(post.getAvatarColor());
            resp.setDepartment(post.getDepartment());
            resp.setSemester(post.getSemester());
            resp.setOrganizationId(post.getOrganizationId());
            resp.setLikesCount(post.getLikesCount());
            resp.setCommentsCount(post.getCommentsCount());
            resp.setFileUrl(post.getFileUrl());
            resp.setFileType(post.getFileType());
            resp.setFileName(post.getFileName());
            resp.setLinkUrl(post.getLinkUrl());
            resp.setLinkTitle(post.getLinkTitle());
            resp.setIsPinned(post.getIsPinned());
            resp.setCreatedAt(post.getCreatedAt());
            resp.setUpdatedAt(post.getUpdatedAt());

            // Check if liked by current user
            resp.setIsLiked(likeRepository.existsByPostIdAndUserId(post.getId(), currentUserId));

            // Fetch profile image and role dynamically
            resolveUserMetadata(
                    post.getCreatedById(),
                    resp::setCreatedByName,
                    resp::setProfilePictureUrl,
                    resp::setRole);

            // Fetch comments
            List<CommunityComment> comments = commentRepository.findByPostIdOrderByCreatedAtAsc(post.getId());
            List<CommentResponse> commentResponses = comments.stream().map(c -> {
                CommentResponse cr = new CommentResponse();
                cr.setId(c.getId());
                cr.setPostId(c.getPostId());
                cr.setContent(c.getContent());
                cr.setCreatedById(c.getCreatedById());
                cr.setCreatedByName(c.getCreatedByName());
                cr.setCreatedByInitials(c.getCreatedByInitials());
                cr.setCreatedAt(c.getCreatedAt());

                // Fetch commenter profile image and role
                resolveUserMetadata(
                        c.getCreatedById(),
                        cr::setCreatedByName,
                        cr::setProfilePictureUrl,
                        cr::setRole);

                return cr;
            }).collect(Collectors.toList());

            resp.setComments(commentResponses);
            return resp;
        }).collect(Collectors.toList());
    }

    @Transactional
    public int toggleLike(Long postId, String userId) {
        CommunityPost post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with id " + postId));

        Optional<PostLike> existingLike = likeRepository.findByPostIdAndUserId(postId, userId);
        if (existingLike.isPresent()) {
            likeRepository.delete(existingLike.get());
            post.setLikesCount(Math.max(0, post.getLikesCount() - 1));
        } else {
            PostLike newLike = new PostLike(null, postId, userId);
            likeRepository.save(newLike);
            post.setLikesCount(post.getLikesCount() + 1);
        }
        postRepository.save(post);
        return post.getLikesCount();
    }

    @Transactional
    public CommentResponse addComment(Long postId, CommentRequest request, String userId) {
        CommunityPost post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with id " + postId));

        CommunityComment comment = new CommunityComment();
        comment.setPostId(postId);
        comment.setContent(request.getContent());
        comment.setCreatedById(userId);
        comment.setCreatedByName("User " + userId);
        comment.setCreatedByInitials("U");

        resolveUserMetadata(
                userId,
                comment::setCreatedByName,
                url -> {
                },
                role -> {
                });
        comment.setCreatedByInitials(getInitials(comment.getCreatedByName()));

        comment = commentRepository.save(comment);

        // Update comment count
        post.setCommentsCount(post.getCommentsCount() + 1);
        postRepository.save(post);

        CommentResponse resp = new CommentResponse();
        resp.setId(comment.getId());
        resp.setPostId(postId);
        resp.setContent(comment.getContent());
        resp.setCreatedById(comment.getCreatedById());
        resp.setCreatedByName(comment.getCreatedByName());
        resp.setCreatedByInitials(comment.getCreatedByInitials());
        resp.setCreatedAt(comment.getCreatedAt());

        resolveUserMetadata(
                userId,
                resp::setCreatedByName,
                resp::setProfilePictureUrl,
                resp::setRole);
        return resp;
    }

    @Transactional
    public void deletePost(Long postId, String organizationId) {
        CommunityPost post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with id " + postId));

        if (!post.getOrganizationId().equals(organizationId)) {
            throw new SecurityException("Cannot delete post from another organization");
        }
        postRepository.delete(post);
    }

    @Transactional
    public CommunityPost togglePin(Long postId, String organizationId) {
        CommunityPost post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with id " + postId));

        if (!post.getOrganizationId().equals(organizationId)) {
            throw new SecurityException("Cannot modify post from another organization");
        }
        post.setIsPinned(!post.getIsPinned());
        CommunityPost savedPost = postRepository.save(post);

        if (savedPost.getIsPinned()) {
            try {
                LMSNotificationEvent event = LMSNotificationEvent.builder()
                        .eventType("PINNED_MESSAGE")
                        .referenceId(savedPost.getId())
                        .title("Pinned Post")
                        .message("A post was pinned in the community: "
                                + (savedPost.getContent() != null && savedPost.getContent().length() > 50
                                        ? savedPost.getContent().substring(0, 50) + "..."
                                        : savedPost.getContent()))
                        .courseId(organizationId)
                        .redirectUrl("/student/community")
                        .createdAt(java.time.LocalDateTime.now())
                        .build();
                String eventJson = objectMapper.writeValueAsString(event);
                kafkaTemplate.send("community-events", eventJson);
            } catch (Exception e) {
                System.err.println("Failed to send pinned post Kafka event: " + e.getMessage());
            }
        }

        return savedPost;
    }

    @Transactional(readOnly = true)
    public StatsResponse getStats(String organizationId) {
        long totalPosts = postRepository.findByOrganizationIdOrderByIsPinnedDescCreatedAtDesc(organizationId).size();

        // Active members (count of unique users posting or liking in this organization)
        List<CommunityPost> posts = postRepository.findByOrganizationIdOrderByIsPinnedDescCreatedAtDesc(organizationId);
        long activeMembers = posts.stream().map(CommunityPost::getCreatedById).distinct().count();
        if (activeMembers == 0)
            activeMembers = 1;

        LocalDateTime startOfToday = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        long postsToday = posts.stream().filter(p -> p.getCreatedAt().isAfter(startOfToday)).count();

        // Calculate Top Contributors
        Map<String, Long> userPostCounts = posts.stream()
                .collect(Collectors.groupingBy(CommunityPost::getCreatedById, Collectors.counting()));

        List<StatsResponse.ContributorDto> topContributors = new ArrayList<>();
        userPostCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .forEach(entry -> {
                    StatsResponse.ContributorDto c = new StatsResponse.ContributorDto();
                    c.setId(entry.getKey());
                    c.setPosts(entry.getValue());
                    resolveUserMetadata(
                            entry.getKey(),
                            c::setName,
                            c::setAvatar,
                            role -> {
                            });
                    topContributors.add(c);
                });

        return new StatsResponse(totalPosts, activeMembers, postsToday, topContributors);
    }
}
