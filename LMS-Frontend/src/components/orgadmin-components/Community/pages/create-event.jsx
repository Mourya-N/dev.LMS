import { useState, useEffect } from "react";
import { TopNavigation } from "../top-navigation";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Calendar, Clock, MapPin, Users, Upload, Tag, HelpCircle, User, Edit, Trash2, Search, Filter } from "lucide-react";
import { getEvents, createEvent, deleteEvent } from "../../../../services/CommunityService";

export function CreateEventPage() {
  const [showPreview, setShowPreview] = useState(true);
  const [events, setEvents] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    title: "Annual Hackathon 2025",
    description: "Join us for a 24-hour hackathon where students collaborate to build innovative solutions. Open to all branches and semesters. Prizes worth \u20B91,00,000!",
    category: "Hackathon",
    tags: "hackathon, coding, teamwork",
    eventDate: "2025-07-15",
    startTime: "09:00",
    endTime: "16:00",
    venue: "Main Auditorium, Block A",
    maxParticipants: "200",
    organizerName: "Student Council",
    contactEmail: "council@college.edu"
  });

  const fetchEventsList = async () => {
    try {
      const res = await getEvents();
      setEvents(res.data);
    } catch (e) {
      console.error("Failed to load events", e);
    }
  };

  useEffect(() => {
    fetchEventsList();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCategorySelect = (category) => {
    setFormData(prev => ({ ...prev, category }));
  };

  const handlePublish = async () => {
    if (!formData.title.trim()) return;
    try {
      const dateStr = `${formData.eventDate} ${formData.startTime}-${formData.endTime}`;
      await createEvent({
        name: formData.title,
        date: dateStr,
        description: formData.description
      });
      alert("Event published successfully!");
      fetchEventsList();
      // Reset title
      setFormData(prev => ({ ...prev, title: "" }));
    } catch (e) {
      console.error("Failed to create event", e);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        await deleteEvent(id);
        fetchEventsList();
      } catch (e) {
        console.error("Failed to delete event", e);
      }
    }
  };

  const categories = ["Academic", "Placements", "Projects", "Coding", "Resources", "Announcements", "Workshop", "Hackathon"];

  return (
    <div className="community-admin font-inter text-slate-800">
      <div className="min-h-screen bg-transparent pb-12">
        <TopNavigation />

        <div className="max-w-[1440px] mx-auto px-6 py-8">
          <Tabs defaultValue="create" className="w-full">
            <div className="flex items-center justify-between mb-8">
              <TabsList className="h-11 bg-white border border-border">
                <TabsTrigger value="create" className="px-6">Create Event</TabsTrigger>
                <TabsTrigger value="manage" className="px-6">Manage Events</TabsTrigger>
              </TabsList>
              <div className="flex gap-3">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" onClick={handlePublish}>
                  Publish Event
                </Button>
              </div>
            </div>

            <TabsContent value="create" className="m-0">
              <div>
                <div className="mb-8">
                  <h1 className="text-3xl font-bold mb-1">Create Event</h1>
                  <p className="text-muted-foreground">Fill in the details below to publish a new community event</p>
                </div>

                <div className={`grid gap-8 ${showPreview ? 'grid-cols-[1fr_400px]' : 'grid-cols-1 max-w-3xl'}`}>
                  {/* Form Section */}
                  <div className="space-y-6">

                    {/* Basic Information */}
                    <Card className="p-6 shadow-sm border-border bg-white">
                      <div className="flex items-center gap-2 mb-6">
                        <Calendar className="w-5 h-5 text-primary" />
                        <h2 className="text-xl font-semibold">Basic Information</h2>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="title">Event Title <span className="text-red-500">*</span></Label>
                          <Input
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            className="bg-accent/30 border-border"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="description">Description <span className="text-red-500">*</span></Label>
                          <Textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            className="min-h-[100px] bg-accent/30 border-border resize-none"
                          />
                        </div>

                        <div className="space-y-3">
                          <Label>Category <span className="text-red-500">*</span></Label>
                          <div className="flex flex-wrap gap-2">
                            {categories.map(cat => (
                              <Badge
                                key={cat}
                                variant={formData.category === cat ? "default" : "outline"}
                                className={`cursor-pointer px-4 py-1.5 text-sm font-normal rounded-full ${formData.category === cat ? 'bg-primary text-primary-foreground' : 'hover:bg-accent/50'
                                  }`}
                                onClick={() => handleCategorySelect(cat)}
                              >
                                {cat}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </Card>

                    {/* Date & Time */}
                    <Card className="p-6 shadow-sm border-border bg-white">
                      <div className="flex items-center gap-2 mb-6">
                        <Clock className="w-5 h-5 text-primary" />
                        <h2 className="text-xl font-semibold">Date & Time</h2>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="eventDate">Event Date <span className="text-red-500">*</span></Label>
                          <Input
                            type="date"
                            id="eventDate"
                            name="eventDate"
                            value={formData.eventDate}
                            onChange={handleInputChange}
                            className="bg-accent/30 border-border"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="startTime">Start Time <span className="text-red-500">*</span></Label>
                          <Input
                            type="time"
                            id="startTime"
                            name="startTime"
                            value={formData.startTime}
                            onChange={handleInputChange}
                            className="bg-accent/30 border-border"
                          />
                        </div>
                      </div>
                    </Card>

                    {/* Location & Participants */}
                    <Card className="p-6 shadow-sm border-border bg-white">
                      <div className="flex items-center gap-2 mb-6">
                        <MapPin className="w-5 h-5 text-primary" />
                        <h2 className="text-xl font-semibold">Location & Participants</h2>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="venue">Venue / Location <span className="text-red-500">*</span></Label>
                          <Input
                            id="venue"
                            name="venue"
                            value={formData.venue}
                            onChange={handleInputChange}
                            className="bg-accent/30 border-border"
                          />
                        </div>
                      </div>
                    </Card>
                  </div>

                  {/* Live Preview Section */}
                  {showPreview && (
                    <div className="relative">
                      <div className="sticky top-6">
                        <Card className="overflow-hidden border-border shadow-md bg-white">
                          {/* Banner Area */}
                          <div className="bg-primary p-6 text-primary-foreground min-h-[160px] flex flex-col justify-between relative overflow-hidden">
                            <div className="flex justify-between items-start z-10">
                              <div className="flex items-center gap-2 text-sm bg-black/20 px-3 py-1.5 rounded-md backdrop-blur-sm">
                                <Calendar className="w-4 h-4" />
                                <span>{formData.eventDate}</span>
                              </div>
                              <Badge className="bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm border-none">
                                {formData.category || 'Category'}
                              </Badge>
                            </div>

                            <div className="mt-6 z-10">
                              <h3 className="text-2xl font-bold mb-2 leading-tight">
                                {formData.title || 'Event Title'}
                              </h3>
                              <div className="flex items-center gap-2 text-primary-foreground/80 text-sm">
                                <MapPin className="w-4 h-4" />
                                <span>{formData.venue || 'Event Location'}</span>
                              </div>
                            </div>
                          </div>

                          <div className="p-6 space-y-6">
                            <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">
                              {formData.description || 'Event description will appear here...'}
                            </p>
                          </div>
                        </Card>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="manage" className="m-0">
              <div>
                <div className="mb-8">
                  <h1 className="text-3xl font-bold mb-1">Manage Events</h1>
                  <p className="text-muted-foreground">View, edit, and organize all your upcoming and past events.</p>
                </div>

                <Card className="border-border shadow-sm mb-6 bg-white">
                  <div className="p-4 flex items-center gap-4 border-b border-border">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input placeholder="Search events..." className="pl-9 bg-accent/30 border-none" />
                    </div>
                  </div>
                  <div className="p-0">
                    <div className="grid grid-cols-[3fr_2fr_auto] gap-4 p-4 font-medium text-muted-foreground text-sm border-b border-border bg-accent/20">
                      <div>Event Name</div>
                      <div>Date</div>
                      <div className="text-right pr-4">Actions</div>
                    </div>
                    {events.map(event => (
                      <div key={event.id} className="grid grid-cols-[3fr_2fr_auto] gap-4 p-4 items-center border-b border-border last:border-0 hover:bg-accent/10 transition-colors">
                        <div>
                          <p className="font-medium">{event.name}</p>
                          <p className="text-xs text-muted-foreground">{event.description ? event.description.substring(0, 50) + "..." : ""}</p>
                        </div>
                        <div className="text-sm">{event.date}</div>
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            onClick={() => handleDelete(event.id)}
                            variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {events.length === 0 && (
                      <div className="text-center py-12 text-muted-foreground">
                        No events scheduled.
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
