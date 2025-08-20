import React,{ useState,useRef } from "react";


const MediaContext = React.createContext(null);

export const useMedia = () => React.useContext(MediaContext);



const MediaProvider = (props)=>{
    const localStream = useRef(new MediaStream());  //this is used for cam stream
    const screenStream = useRef(new MediaStream());
    const micStream = useRef(new MediaStream());
    
    // const remoteStream = useRef([]);
    const [remoteStream,setRemoteStream] = useState(new Map());
    // console.log("localStream",localStream.current.getTracks());
    console.log("media provider call"); 

    return (
    <MediaContext.Provider value={{
        localStream,
        screenStream,
        remoteStream,
        micStream,
        setRemoteStream
    }}>
        {props.children}
    </MediaContext.Provider>)

}

export {
    MediaProvider
}