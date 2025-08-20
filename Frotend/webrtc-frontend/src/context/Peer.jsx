import React, { useMemo, useRef } from 'react'
import { config } from '../config.js';
import { useMedia } from './Media';
import useSocket from './Socket.jsx';
import { io } from 'socket.io-client';
// import {}


const PeerContext = React.createContext(null);

// console.log("media provider call");

export const usePeer = () => React.useContext(PeerContext);


const PeerProvider = (props) => {

    console.log("peer provider call");

    const peerConnections = useRef(new Map());
    const peerMakingOffer = useRef(new Map());
    const peerTrackDetails = useRef({});
    const peerNegotiationDetails = useRef({});
    let isNegotiationStarted = false;

    const { localStream, screenStream, micStream, screenRef, remoteStream, setRemoteStream } = useMedia();
    const { socketRef } = useSocket();

    const addIceQueue = useRef([]);


    const createPeerConnection = async (socketId, isCaller) => {

        const peer = new RTCPeerConnection({
            iceServers: [
                {
                    urls: [
                        "stun:stun.l.google.com:19302",
                        "stun:global.stun.twilio.com:3478",
                    ],
                },
                { urls: "stun:stun1.l.google.com:19302" },
                { urls: "stun:stun2.l.google.com:19302" },
                { urls: "stun:stun.stunprotocol.org:3478" },
            ]
        })

        peerConnections.current.set(socketId, peer);
        // peerMakingOffer.current.set(socketId, false);

        // add Two empty stream for mic+cam and screen
        // update: adding null track or stream creating issue so i'm gonna deep dive in negotiation and replace track when toggling and if track is not their then add track which lead to call negotiation

        // peer.addTransceiver('audio', { direction: 'sendrecv' });

        if (isCaller) {
            peer.addTransceiver('video', { direction: 'sendrecv' });
            peer.addTransceiver('audio', { direction: 'sendrecv' });
        }

        peerTrackDetails.current[socketId] = {}

        peer.ontrack = (event) => {
            console.log("type", event);
            const track = event.track;
            // const ev = event;
            const transceiver = event.transceiver;
            track.onunmute = () => {
                console.log("Track became active:", track.kind, transceiver);

                console.log(peer.getTransceivers());
                setRemoteStream(prev => {
                    const newMap = new Map(prev);
                    const mapValue = newMap.get(socketId) || {};
                    peer.getReceivers().forEach((receiver) => {
                        if (receiver.mid === transceiver.mid) {
                            mapValue[transceiver.mid] = receiver.track;
                        }
                    })
                    mapValue[transceiver.mid] = track;
                    newMap.set(socketId, mapValue);
                    return newMap;
                })
                // videoRef.current.srcObject = event.streams[0];
            };

            track.onmute = () => {
                console.log("Track muted (no frames coming).");
                console.log(peer.getTransceivers());
            };

            track.onended = () => {
                console.log("Track ended.");
            };

            setRemoteStream(prev => {
                const newMap = new Map(prev);
                const mapValue = newMap.get(socketId) || {};
                peer.getReceivers().forEach((receiver) => {
                    if (receiver.mid === transceiver.mid) {
                        mapValue[transceiver.mid] = receiver.track;
                    }
                })
                mapValue[transceiver.mid] = track;
                newMap.set(socketId, mapValue);
                return newMap;
            })
        }


        peer.onicecandidate = (event) => {
            if (event.candidate) {
                console.log("ice candidate", event);
                socketRef.current.emit("add-ice-candidate", { ev: event.candidate, socketId: socketId });
            }
        }

        peer.oniceconnectionstatechange = () => {
            console.log("ICE state:", peer.iceConnectionState);
        };

        peer.onnegotiationneeded = async () => {
            console.log("in nego funct");
            console.log(peerNegotiationDetails.current[socketId]);
            console.log(peerNegotiationDetails.current[socketId].initialNegotiation);
            if (peerNegotiationDetails.current[socketId].initialNegotiation === false) {
                console.log("nego is not called");
                return;
            }
            console.log("nego is called");
            try {
                if (peerNegotiationDetails.current[socketId].isMakingOffer === true) {
                    console.log("nego log true");
                    return;
                }
                peerNegotiationDetails.current[socketId].isMakingOffer = true;
                const offer = await peer.createOffer();
                await peer.setLocalDescription(offer);
                socketRef.current.emit('send-offer', { offer: offer, data: { fromId: socketRef.current.id, toId: socketId } });
                console.log("socker id and creating offer", socketId, offer);
                // return offer;
            } catch (error) {
                console.log("error while negotiation", error);
            }
            finally {
                peerNegotiationDetails.current[socketId].isMakingOffer = false;
            }
        }

        peer.onconnectionstatechange = () => {
            console.log("onConnectionstatechange");
            if (peer.connectionState === "connected") {
                console.log("Negotiation complete, check transceivers:");
                peer.getTransceivers().forEach(t => {
                    console.log(t.mid, t.direction, t.currentDirection);
                });
            }
        };


        peer.onsignalingstatechange = () => {
            console.log("Signaling state:", peer.signalingState);

            if (peer.signalingState === "stable") {
                console.log("✅ Negotiation finished successfully");
                peer.getTransceivers().forEach(t => {
                    console.log(t.mid, t.direction, t.currentDirection);
                });
            }
        };

        return peer
    }


    const createOffer = async (socketId) => {
        peerNegotiationDetails.current[socketId] = {
            isPolite: false,
            initialNegotiation: false,
            isMakingOffer: false
        }
        console.log("before calling create peer connection");
        console.log(peerNegotiationDetails.current[socketId]);
        const peer = await createPeerConnection(socketId, true);
        // isMaking Offer true kro
        peerNegotiationDetails.current[socketId].isMakingOffer = true;
        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);
        peerNegotiationDetails.current[socketId].isMakingOffer = false;
        // peerNegotiationDetails.current[socketId].isPolite = true;
        peerNegotiationDetails.current[socketId].initialNegotiation = true;
        return offer;
    }

    const createAnswer = async (offer, socketId) => {

        peerNegotiationDetails.current[socketId] = {
            isPolite: false,
            initialNegotiation: false,
            isMakingOffer: false
        }

        const peer = await createPeerConnection(socketId, false);
        await peer.setRemoteDescription(offer);

        peerNegotiationDetails.current[socketId].isMakingOffer = true;

        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);

        peerNegotiationDetails.current[socketId].isMakingOffer = false;
        peerNegotiationDetails.current[socketId].initialNegotiation = true;
        await completeQueue();

        console.log("answer", answer);
        return answer;

        // peerNegotiationDetails.current[socketId] = {
        //     isMakingOffer: true
        // }
        // peerNegotiationDetails.current[socketId] = {
        //     isMakingOffer: false
        // }

    }

    const responseAnswer = async (answer, socketId) => {
        const peer = peerConnections.current.get(socketId);
        await peer.setRemoteDescription(answer);

        await completeQueue();

        peer.getTransceivers().forEach((transceiver) => {
            console.log("i itereate");
            transceiver.receiver.track.onunmute = () => {
                console.log("rec track is active");
            }

            transceiver.receiver.track.onmute = () => {
                console.log("rec track is muted");
            }
        })

        console.log(peer.getTransceivers());
        // peer.ontrack = (event) => {
        //     console.log("type", event);
        //     const track = event.track;
        //     // const ev = event;
        //     const transceiver=event.transceiver;
        //     track.onunmute = () => {
        //         console.log("Track became active:", track.kind,transceiver);

        //         console.log(peer.getTransceivers());
        //         setRemoteStream(prev => {
        //             const newMap = new Map(prev);
        //             const mapValue = newMap.get(socketId) || {};
        //             peer.getReceivers().forEach((receiver) => {
        //                 if(receiver.mid === transceiver.mid){
        //                     mapValue[transceiver.mid] = receiver.track;
        //                 }
        //             })
        //             mapValue[transceiver.mid] = track;
        //             newMap.set(socketId, mapValue);
        //             return newMap;
        //         })
        //         // videoRef.current.srcObject = event.streams[0];
        //     };

        //     track.onmute = () => {
        //         console.log("Track muted (no frames coming).");
        //         console.log(peer.getTransceivers());
        //     };

        //     track.onended = () => {
        //         console.log("Track ended.");
        //     };

        //     setRemoteStream(prev => {
        //         const newMap = new Map(prev);
        //         const mapValue = newMap.get(socketId) || {};
        //         peer.getReceivers().forEach((receiver) => {
        //             if(receiver.mid === transceiver.mid){
        //                 mapValue[transceiver.mid] = receiver.track;
        //             }
        //         })
        //         mapValue[transceiver.mid] = track;
        //         newMap.set(socketId, mapValue);
        //         return newMap;
        //     })
        // }
    }

    const handleNego = async (offer, socketId) => {
        if (peerConnections.current.get(socketId) === undefined) {
            console.log("welcome");
            peerNegotiationDetails.current[socketId] = {
                isPolite: true,
                isMakingOffer: false,
                ignoreOffer: false,
                isRemoteAnswerPending: false
            }
            await createPeerConnection(socketId, false);
        }
        let peerDet = peerNegotiationDetails.current[socketId]
        console.log(peerConnections.current[socketId]);
        // check for we are able to take Offer or not 
        const readyForOffer = !peerDet.isMakingOffer && (peerConnections.current.get(socketId).signalingState === 'stable' || peerDet.isRemoteAnswerPending)

        // if yes,check for collision
        const checkCollision = !readyForOffer && offer.type === 'offer'
        const isIgnoreOffer = !peerDet.isPolite && checkCollision
        if (isIgnoreOffer) { return }

        peerDet.isRemoteAnswerPending = offer.type === 'answer';

        const peer = peerConnections.current.get(socketId);
        await peer.setRemoteDescription(offer);

        peerDet.isRemoteAnswerPending = false;

        if (offer.type === 'offer') {
            console.log("run ho rha hei");
            const offerResult = await peer.setLocalDescription(offer);

            console.log("offer result", offerResult);
            return offerResult
        }
    }

    const removePeer = async (socketId) => {
        peerConnections.current.delete(socketId);
        peerMakingOffer.current.delete(socketId);
    }

    const addTrackInEachSocket = async (stream, mediaType, mediaKind) => {
        peerConnections.current.forEach((value, key) => {
            console.log("before", value.getTransceivers());
            if (mediaType === "cam") {
                // const transreciever = value.getTransceivers()[0];
                // stream.getTracks().forEach((track)=>{
                //     if(track.kind === mediaKind){
                //         transreciever.sender.replaceTrack(track);
                //     }
                // })
                value.getTransceivers().forEach((transreciever) => {
                    if (transreciever.mid === "0") {
                        stream.getTracks().forEach((track) => {
                            if (track.kind === mediaKind) {
                                transreciever.sender.replaceTrack(track);

                            }
                        })
                    }
                })
            }
            else if (mediaType === "mic") {
                const transreciever = value.getTransceivers()[1];
            }
            else {
                const transreciever = value.getTransceivers()[2];
            }
            console.log("after", value.getTransceivers());
        })

    }

    const removeTrackInEachSocket = async (trackType) => {
        console.log("remove track is called ");
        peerConnections.current.forEach((value, key) => {
            console.log(key, value.getTransceivers());
        })
    }

    const addIceCandidate = async (candidateCred) => {
        console.log("hello from add ice");
        const { ev, fromId, toId } = candidateCred;
        const peer = peerConnections.current.get(fromId);
        if (!peer) return;

        console.log("ice try to adding", ev);
        if (peer.remoteDescription && peer.remoteDescription.type) {
            try {
                await peer.addIceCandidate(ev);
            } catch (error) {
                console.log("error while adding ice candidate", error);
            }
        }
        else {
            addIceQueue.current.push(candidateCred);
        }

    }

    const completeQueue = async () => {
        addIceQueue.current.map(async (candidateCred) => {
            await addIceCandidate(candidateCred);
        })
        addIceQueue.current = [];
    }


    return <PeerContext.Provider value={{
        createOffer,
        createAnswer,
        responseAnswer,
        peerConnections,
        addIceCandidate,
        removePeer,
        addTrackInEachSocket,
        removeTrackInEachSocket
    }}>
        {props.children}
    </PeerContext.Provider>
}

export {
    PeerProvider
}