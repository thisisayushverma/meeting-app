import express from 'express';
import { Server } from 'socket.io';
import { createServer } from 'http';
import { setInterval } from 'timers';
import {v4 as uuid} from "uuid"
import cors from "cors";

const app = express();
app.use(cors({
    origin:"*"
}));

app.use(express.json());
app.use(express.urlencoded({extended:true}));
const server = createServer(app);

const io = new Server(server,{
    cors:{
        origin:"*"
    }
});


io.on('connection',(socket)=>{
    console.log("user connected ",socket.id);

    socket.on('disconnect',()=>{
        console.log("user disconnected",socket.id);
    })

    // socket.on('leave-room',(roomId)=>{
    //     console.log("leaving room ",roomId);
    //     socket.leave(roomId);
    //     console.log("room left ",roomId,io.sockets.adapter.rooms.get(roomId)?.size);
    // })

    // socket.on('')



    socket.on('create-room',(socketId)=>{
        // const roomId = uuid();
        const roomId = 12345;
        console.log(roomId.toString());
        socket.join(roomId.toString());
        socket.emit('room-created',roomId);
        console.log("room created ",roomId,io.sockets.adapter.rooms.get(roomId)?.size);
    })

    socket.on('join-room',(roomId)=>{
        console.log("joining room ",typeof roomId);
        socket.join(roomId);
        console.log("room joined ",roomId,io.sockets.adapter.rooms.get(roomId)?.size);

        // socket.emit("user-joined",{socketId:socket.id,roomId:roomId});
        socket.to(roomId).emit('user-joined',{socketId:socket.id,roomId:roomId});
    })

    

    socket.on('send-offer',(credential)=>{
        const {offer,data} = credential;
        // console.log(offer,data);
        console.log(`${data.fromId} sent offer to ${data.toId}`,data.roomId);
        io.to(data.toId).emit('forwarded-offer',credential);
    })

    socket.on('send-answer',(credential)=>{
        const {answer,data} = credential;
        console.log(`${data.fromId} sent answer to ${data.toId}`);
        io.to(data.toId).emit('forwarded-answer',credential);
    })

    socket.on('leave-room',({roomId,socektId})=>{
        console.log("leaving room ",roomId);
        socket.leave(roomId);
        socket.to(roomId).emit('user-left',{socketId:socektId,roomId:roomId});
    })
    // socket.on('answer-offer',(credential)=>{
    //     const {answer,data} = credential;
    //     socket.to(data.roomId).emit('forwarded-answer',credential);
    // })

    socket.on('add-ice-candidate',(credential)=>{
        const {ev,socketId} = credential;
        console.log("send ice candidate to",socketId);
        io.to(socketId).emit('forwarded-ice-candidate',{ev,fromId:socket.id,toId:socketId});
    })
})


app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.post('/check-joining-room', (req, res) => {
    const joinCode = req.body.joinCode;
    console.log("join code ",joinCode);
    return res.status(200).json({
        success:true,
        roomId:joinCode
    })
})

server.listen(3000,()=>{
    console.log('listening on port 3000');
});