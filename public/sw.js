self.addEventListener("push", function (event) {
    const data = event.data.json();

    const options = {
        body: data.message,
        icon: "/vite.svg",
        badge: "/vite.svg",
    };

    event.waitUntil(
        self.registration.showNotification("Yangi Ticket", options)
    );
});
