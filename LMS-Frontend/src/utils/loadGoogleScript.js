export const loadGoogleScript = () => {
  return new Promise((resolve) => {
    if (window.google && window.google.accounts) {
      resolve(window.google);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      resolve(window.google);
    };
    document.head.appendChild(script);
  });
};
