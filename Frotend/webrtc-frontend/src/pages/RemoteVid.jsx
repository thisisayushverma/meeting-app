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
    const screenStream = new MediaStream();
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
                    // if (micSteam.getTracks().length === 0) {
                    //     micSteam.addTrack(key[1]);
                    // }
                    // else {
                    //     micSteam.removeTrack(micSteam.getTracks()[0]);
                    //     micSteam.addTrack(key[1]);
                    // }
                }
                else if (key[0] === '2') {
                    // if (screenStream.getTracks().length === 0) {
                    //     screenStream.addTrack(key[1].track);
                    // }
                    // else {
                    //     screenStream.removeTrack(screenStream.getTracks()[0]);
                    //     screenStream.addTrack(key[1].track);
                    // }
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
                <div className='w-[150px] h-[150px] border-2'>
                    <video ref={camRef} autoPlay  />
                </div>
            }
        </div>
    )
}

export default RemoteVid
