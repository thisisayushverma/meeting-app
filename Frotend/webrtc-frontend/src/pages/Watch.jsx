import React, { useEffect, useState } from 'react'

function Watch() {
  

  const [temp,setTemp] = useState(0);


  console.log(temp);

  
  
  // useEffect(()=>{
  //   console.log("watch");

  //   socket.on('connect',()=>{
  //     console.log("connected",socket);
  //     socket.emit('join-room',{roomid:12345});
  //   })
    
  //   socket.on('user-joined',(data)=>{
  //     const {socketId,roomId} = data;
  //     console.log("user joined",roomId,socketId);
  //   })
    



  // },[])



  return (
    <div>
      Watch
      <button onClick={()=> setTemp(temp+1)}>
        Add
      </button>
    </div>
  )
}

export default Watch
Watch