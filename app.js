const express = require("express");
const app = express();

const http = require("http");
const server = http.createServer(app);
const io = require("socket.io")(server);


const path = require("path");
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));

// Socket.io connection logic
io.on("connection", function(socket) {
    console.log("A user connected:", socket.id);

    // Broadcast the location of the sender to everyone else
    socket.on("send-location", function(data) {
        io.emit("receive-location", { id: socket.id, ...data });
    });

    // Notify connected clients when someone disconnects
    socket.on("disconnect", function() {
        io.emit("user-disconnected", socket.id);
        console.log("A user disconnected:", socket.id);
    });
});

app.get("/", function(req, res) {
    res.render("index");    
});

server.listen(3000, function(){
    console.log("Server started on port 3000");
});