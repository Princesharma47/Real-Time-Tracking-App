const socket = io();

// Check if the browser supports geolocation
if (navigator.geolocation) {
    // Set options for high accuracy, a 5-second timeout, and no caching
    navigator.geolocation.watchPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            // Emit the latitude and longitude via a socket with "send-location"
            socket.emit("send-location", { latitude, longitude });
        },
        (error) => {
            // Log any errors to the console
            console.error(error);
        },
        {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0,
        }
    );
}

// Initialize a map centered at coordinates (0, 0) with a zoom level of 15 using Leaflet
const map = L.map("map").setView([0, 0], 15);

// Add OpenStreetMap tiles to the map
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "OpenStreetMap",
}).addTo(map);

// Create an empty object markers
const markers = {};

// When receiving location data via the socket
socket.on("receive-location", (data) => {
    const { id, latitude, longitude } = data;
    // Center the map on the new coordinates
    map.setView([latitude, longitude]);

    // If a marker for the id exists, update its position
    if (markers[id]) {
        markers[id].setLatLng([latitude, longitude]);
    } else {
        // otherwise, create a new marker at the given coordinates and add it to the map
        markers[id] = L.marker([latitude, longitude]).addTo(map);
    }
});

// When a user disconnects, remove their marker from the map and delete it from markers
socket.on("user-disconnected", (id) => {
    if (markers[id]) {
        map.removeLayer(markers[id]);
        delete markers[id];
    }
});
