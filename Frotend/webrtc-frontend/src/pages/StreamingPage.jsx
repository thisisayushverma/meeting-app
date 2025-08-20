import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react'
import { getDisplayMedia, openMediaDevices } from '../services/webrtc.js'
import { config } from '../config.js';
import { io } from 'socket.io-client';
import { useNavigate, useParams } from 'react-router';
import { usePeer } from '../context/Peer.jsx';
import { useMedia } from '../context/Media.jsx';
import useSocket from "../context/Socket.jsx";
import RemoteVid from './RemoteVid.jsx';

function StreamingPage() {
    // const socketRef = useRef(null);

    const { socketRef } = useSocket();

    //  param id
    const [roomId, setRoomId] = useState(useParams().roomId);
    const navigate = useNavigate();
    //cam setting 
    const vidRef = useRef(null);
    const screenRef = useRef(null);

    const [cam, setCam] = useState(false);
    const [mic, setMic] = useState(false);
    const [screen, setScreen] = useState(false);

    const {
        peerConnections,
        createOffer,
        createAnswer,
        responseAnswer,
        removePeer,
        addTrackInEachSocket,
        removeTrackInEachSocket,
        addIceCandidate
    } = usePeer();


    // mainStream
    // const tempStream = new MediaStream();
    // const [localStream, setLocalStream] = useState(tempStream);
    // const [screenStream, setScreenStream] = useState(new MediaStream());

    const { localStream, screenStream, remoteStream, micStream } = useMedia();

    // useEffect(()=>{
    //     console.log("upadated stream mic",localStream.current);
    //     console.log("upadted tack of mic",localStream.current.getTracks());

    //     console.log("video ref change");
    //     vidRef.current.srcObject = localStream.current;  
    // },[localStream.current])

    useEffect(() => {
        console.log("useEffect call");

        socketRef.current.on('connect', () => {
            console.log("connected", socketRef.current.id);
        })

        if (roomId === undefined) {
            socketRef.current.emit('create-room', socketRef.current.id);
        }
        else {
            socketRef.current.emit('join-room', (roomId))
        }

        socketRef.current.on('room-created', (data) => {
            console.log("Room is created and you joined");
        })

        socketRef.current.on('user-joined', handleCreateOffer)

        socketRef.current.on('forwarded-offer', handleCreateAnswer)

        socketRef.current.on('forwarded-answer', handleResponseAnswer)

        socketRef.current.on('forwarded-ice-candidate', addIceCandidate)



        return () => {
            socketRef.current.on('disconnect', () => {
                console.log("disconnected");
            })


            socketRef.current.off('room-created', (data) => {
                console.log("Room is created and you joined");
            })

            socketRef.current.off('user-joined', handleCreateOffer)

            socketRef.current.off('forwarded-offer', handleCreateAnswer)

            socketRef.current.off('forwarded-answer', handleResponseAnswer)

            socketRef.current.off('forwarded-ice-candidate', addIceCandidate)

            socketRef.current.disconnect();
            // WebSocket.emit('leave-room', {roomId:roomId,socketId:socketRef.current?.id});
            // WebSocket.disconnect();
            // console.log("disconnected");
            // WebSocket.off('connect')
            // WebSocket.off('message')
            // WebSocket.off('room-created')
            // WebSocket.off('user-joined', handleCreateOffer)
            // WebSocket.off('offer', handleCreateAnswer)
            // WebSocket.off('answer', handleResponseAnswer)
            // WebSocket.off('forwarded-ice-candidate',handleIceCandidate);
        }
    }, [])

    // useEffect(()=>{
    //     console.log("remote stream",remoteStream.current);
    // },[remoteStream.current])


    // On Camera Setting Change
    useEffect(() => {
        // new implementation

        const handleCamToggle = async () => {
            console.log("for camera");
            console.log("cam", cam, "mic", mic);
            // localStream.current.getTracks().map((track) => {
            //     if (track.kind === "video") {
            //         track.stop();
            //     }
            // })

            // if (cam || mic) {
            //     localStream.current = await openMediaDevices({ video: cam, audio: mic });
            // }

            if (cam) {
                const tempStream = await openMediaDevices({ video: true });
                localStream.current.addTrack(tempStream.getTracks()[0]);
                addTrackInEachSocket(localStream.current, "cam", "video")
            }
            else {
                localStream.current.getTracks().map((track) => {
                    if (track.kind === "video") {
                        track.stop();
                        localStream.current.removeTrack(track);
                    }
                })
                removeTrackInEachSocket("cam");
            }
            vidRef.current.srcObject = localStream.current;

            console.log("upadted tack of cam", localStream.current.getTracks());
        }
        handleCamToggle();

    }, [cam])

    // On Mic Setting Change 
    useEffect(() => {

        const handleMicToggle = async () => {
            console.log("for mic");
            console.log("cam", cam, "mic", mic);
            localStream.current.getTracks().map((track) => {
                track.stop();
            })
            if (cam || mic) {
                localStream.current = await openMediaDevices({ video: cam, audio: mic });
            }

            vidRef.current.srcObject = localStream.current;
            console.log("upadted tack of mic", localStream.current.getTracks());

        }
        handleMicToggle();
        // const onMicSettingChange = async () => {
        //     if (mic) {
        //         const stream = await openMediaDevices({
        //             audio: true
        //         })
        //         stream.getTracks()[0].type = "microphone"
        //         const getStream = micStream.current;
        //         getStream.addTrack(stream.getTracks()[0])
        //         // setLocalStream(getStream);
        //         micStream.current = getStream;
        //         // addTrackInEachSocket(micStream, stream.getTracks()[0],'microphone');
        //     }
        //     else {
        //         const getStream = micStream.current;

        //         micStream.current.getTracks().map((track) => {
        //             if (track.kind === "audio") {
        //                 // track.enabled = false;
        //                 getStream.removeTrack(track);
        //             }
        //         })

        //         // getStream?.getTracks().forEach((track)=>{
        //         //     if(track.kind === "audio"){
        //         //         track.stop();
        //         //     }
        //         // })
        //         // setLocalStream(getStream);
        //         micStream.current = getStream;
        //         // micStream.current.getTracks()[0].enabled = false;
        //         removeTrackInEachSocket('microphone');
        //     }
        // }
        // onMicSettingChange();
    }, [mic])

    // On Screen Setting Change
    useEffect(() => {
        const onScreenSettingChange = async () => {
            console.log("screen setting", screen);
            if (screen) {
                const scStream = await getDisplayMedia({
                    video: {
                        cursor: 'always' | 'motion' | 'never',
                        displaySurface: 'application' | 'browser' | 'monitor' | 'window'
                    }
                })
                scStream.getTracks()[0].type = "screen";
                screenRef.current.srcObject = scStream;
                screenStream.current = scStream;
                addTrackInEachSocket(screenStream, scStream.getTracks()[0], 'screen');
            }
            else {
                const getStream = screenStream.current;
                screenStream.current?.getTracks().forEach((track) => {
                    track.stop();
                    // track.enabled = false;
                })
                screenRef.current.srcObject = null;
                screenStream.current = getStream;
                // screenStream.current.getTracks()[0].enabled = false;
                removeTrackInEachSocket('screen');
            }
        }
        onScreenSettingChange();
    }, [screen])


    const handleCreateOffer = useCallback(async (data) => {
        const { socketId, roomId } = data;
        console.log("create offer");
        console.log("new User joined", data);
        const offer = await createOffer(socketId);

        console.log("socker id and creating offer", socketId, offer);
        socketRef.current.emit('send-offer', { offer: offer, data: { fromId: socketRef.current.id, toId: socketId, roomId: roomId } });
        // console.log(peer);
    }, [])

    const handleCreateAnswer = useCallback(async (offerDetails) => {

        const { offer, data } = offerDetails;
        const answer = await createAnswer(offer, data.fromId);

        if (answer === null) { return }

        console.log(`take offer from ${data?.fromId} and creating answer for ${data?.toId}`, answer);

        socketRef.current.emit('send-answer', { answer: answer, data: { fromId: data.toId, toId: data.fromId, roomId: data.roomId } });

        // console.log(peer);
    }, [])


    const handleResponseAnswer = useCallback(async (answerDetails) => {
        const { answer, data } = answerDetails;
        console.log("answer", answerDetails);
        console.log("socker id and  take answer", data?.socketId, answer);
        await responseAnswer(answer, data.fromId);
        // console.log(peer);
    }, [])

    // const handleIceCandidate = useCallback(async (candidateCred)=>{
    //     await addIceCandidate(candidateCred);
    // },[])

    console.log("streaming page");

    console.log("remote stream", remoteStream.size);

    const handleClosePage = () => {
        console.log("roomId", roomId);
        setCam(false);
        setMic(false);
        setScreen(false);
        if (socketRef.current && roomId) {
            socketRef.current.emit('leave-room', { roomId: roomId, socketId: socketRef.current.id });
        }
        if (window.history.length > 1) {
            navigate(-1)
        }
        else {
            window.close();
        }
    }

    return (
        <div className='w-full h-screen relative flex justify-center gap-2'>

            <div className='flex h-[15rem] gap-2 m-1'>
                <div className='w-[20rem]  border '>
                    <video autoPlay className='w-full h-full border' ref={vidRef} />
                </div>

                <div className='w-[20rem]  border '>
                    <video autoPlay className='w-full h-full border' ref={screenRef} />
                </div>
            </div>

            <div className='flex gap-2 w-full overflow-auto'>
                {
                    remoteStream.size > 0 ? (
                        remoteStream.forEach((value, key) => {
                            console.log("key", key);
                            console.log("value", value);
                        })
                    ) : null
                }
            </div>

            <div className='absolute w-[90%] h-[10rem] border-2 left-[5%] bottom-[7rem] z-2 flex gap-2 overflow-auto'>
                {
                    [...remoteStream.entries()].map(([key, value]) => {
                        return <RemoteVid key={key} value={key} />
                    })
                }
            </div>

            <div className='absolute w-[80%] h-[6rem] border left-[10%] bottom-0 z-2 flex gap-2 flex-col items-center justify-center'>
                <div className='flex gap-2 w-[50%] justify-center'>
                    <div className={`px-5 flex items-center gap-2 rounded-full ${mic ? "bg-[#3b3b]" : "bg-[#808080]"}`} onClick={() => {
                        setMic((prev) => !prev);
                    }}>
                        Mic
                    </div>

                    <div className={`px-5 py-2 flex items-center gap-2 rounded-full ${cam ? "bg-[#3b3b]" : "bg-[#808080]"}`} onClick={async () => {
                        // handleDeviceAccessiblity("video", !cam)
                        setCam((prev) => !prev)
                    }}>
                        Camera
                    </div>

                    <div className={`my-2 px-5  ${screen ? "bg-[#3b3b]" : "bg-[#808080]"} rounded-full text-white font-semibold text-lg text-center cursor-pointer`} onClick={() => { setScreen((prev) => !prev) }}>
                        Screen Share
                    </div>

                    <div className=' my-2 px-5 bg-[#d82626] rounded-full text-white font-semibold text-lg text-center cursor-pointer' onClick={handleClosePage}>
                        Close
                    </div>
                </div>
            </div>
        </div>
    )
}

export default StreamingPage
