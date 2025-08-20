import { useEffect, useRef, useState } from 'react'
import './App.css'
import { openMediaDevices } from './services/webrtc.js'
import { useNavigate } from 'react-router'

function App() {
  const navigate = useNavigate();
  // const [outputDevList , setOutputDevList] = useState([])
  // const [vidsrc,setVidSrc] = useState(null);
  // const vidref = useRef(null);
  // useEffect(() => {
  //   const init = async () => {
  //     const stream = await openMediaDevices({ audio: true, video: true });
  //     await navigator.mediaDevices.enumerateDevices()
  //       .then((enumerate) => {
  //         console.log(enumerate);
  //         const tempArray = enumerate.map((device) => {
  //           return {
  //             kind:device.kind,
  //             id:device.deviceId,
  //             label:device.label
  //           }
  //         })
  //         console.log(tempArray);
  //         setOutputDevList([...tempArray]);
  //       });
  //     console.log(outputDevList);
  //     console.log(stream);
  //   }

  //   init();
  // }, []);

  // useEffect(()=>{

  //   const init = async ()=>{
  //     if(vidsrc!==null){
  //       const constraints = {
  //         audio: {echoCancellation:true},
  //         video :{
  //           'deviceId': vidsrc,
  //         }
  //       }
  
  //       if(vidref.current){
  //         vidref.current.srcObject = await navigator.mediaDevices.getUserMedia(constraints);
  //       }
  //     }
  //   }

  //  init();
    
  // },[vidsrc])

  const  handleClick = (location)=>{
    navigate(`/${location}`);
  }

  return (
    <>
     <div className='w-full h-screen border bg-[#3a3a3a]  flex items-center justify-center gap-5'>
      <div  className='text-2xl text-white font-bold border-1 p-5 cursor-pointer' onClick={()=>{
        handleClick('stream')
      }}>
        Stream
      </div>

      <div className='text-2xl text-white font-bold border-1 p-5 cursor-pointer' onClick={()=>{
        handleClick('watch')
      }}>
        Watch
      </div>
     </div>
    </>
  )
}

export default App
