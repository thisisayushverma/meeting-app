import React, { useEffect, useRef } from 'react'
import { useMedia } from '../context/Media';

function RemoteVid({ value }) {

    const { remoteStream } = useMedia();
    const camRef = useRef(null);
    const screenRef = useRef(null);
    console.log("remoteStream", remoteStream.get(value));
    console.log("value of stream", value);

    const camStream = useRef(new MediaStream());
    const micSteam = new MediaStream();
    const combineStream = new MediaStream();
    const screenStream = useRef(new MediaStream());
    const tempRemoteStream = remoteStream.get(value);
    
    
    
    useEffect(() => {
        console.log("something changed");
        if (tempRemoteStream !== undefined && tempRemoteStream !== null) {
            console.log(tempRemoteStream);
            Object.entries(tempRemoteStream).forEach((key, ind) => {
                console.log(key[1], value);
                if (key[0] === '0') {
                    console.log("hello from remote vid",key[1]);
                    const oldTrack = camStream.current.getTracks().find(t => t.kind === key[1].kind);
                    if(oldTrack) camStream.current.removeTrack(oldTrack);
                    camStream.current.addTrack(key[1]);
                    // camStream.current=key[1];
                }
                else if (key[0] === '1') {
                    console.log("hello from remote audio",key[1]);
                    const oldTrack = camStream.current.getTracks().find(t => t.kind === key[1].kind);
                    if(oldTrack) camStream.current.removeTrack(oldTrack);
                    camStream.current.addTrack(key[1]);
                }
                else if (key[0] === '2') {
                    console.log("hello from remote screen",key[1]);
                    const oldTrack = screenStream.current.getTracks().find(t => t.kind === key[1].kind);
                    if(oldTrack) screenStream.current.removeTrack(oldTrack);
                    screenStream.current.addTrack(key[1]);
                }
            })
    
        }

        // camStream.getTracks().forEach((track) => {
        //     combineStream.addTrack(track);
        // })

        // micSteam.getTracks().forEach((track) => {
        //     combineStream.addTrack(track);
        // })

        // console.log(combineStream.getTracks());

        
        if(camStream.current)   camRef.current.srcObject = camStream.current;
        if(screenStream.current) screenRef.current.srcObject = screenStream.current;
        // return () => {
        //     camStream.current.getTracks().forEach((track) => {
        //         track.stop();
        //     })
        //     micSteam.getTracks().forEach((track) => {
        //         track.stop();
        //     })
        // }
    }, [tempRemoteStream])


    return (
        <div >
            {
                <div className='h-[150px] border-2 flex gap-2'>
                    <video ref={camRef} autoPlay  className='border-2 h-[150px] w-[200px]' />
                    <video ref={screenRef} autoPlay className='border-2 h-[150px] w-[200px]' />
                </div>
            }
        </div>
    )
}

export default RemoteVid
