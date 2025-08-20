import React, { useState } from 'react'
import { config } from '../config.js';
import { useNavigate } from 'react-router'


function Stream() {
  const navigate = useNavigate();
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const handleJoinRoom = async () => {
    if (joinCode) {
      // check joining code is correct
      setLoading(true);
      await fetch(`${config.backendUrl}/check-joining-room`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ joinCode })
      })
      .then((response) => response.json())
      .then((data) => {
        if(data.success === true){
          navigate(`/streaming/${joinCode}`)
        }
        else{
          throw new Error(data.message);
        }
      })
      .catch((error) => {
        alert("Joing code is incorrect or error occured",error.message);
      });
      setJoinCode('');
      setLoading(false);
    }
    else {
      alert("Please enter joining code");
    }
  }
  return (
    <div className='w-full h-screen flex flex-col justify-center items-center gap-5'>
      {
        loading ? (
          <div className='h-[2rem] w-[2rem] border-b-2 rounded-full animate-spin'>

          </div>
        ) : (

          <div className='w-[50%] h-[40%] flex justify-center items-center flex-col   bg-[#303030]  text-white  rounded-sm  '>

            <form className='h-[5rem] w-[25rem] text-center flex items-center justify-center gap-2 ' onSubmit={handleJoinRoom}>
              <input placeholder='Enter joining code ...' className='bg-[#3a3a3a] p-2 rounded-sm w-[20rem] h-[3rem] text-xl focus:outline-none ' value={joinCode} onChange={(e) => setJoinCode(e.target.value)} />
            </form>
            <p className='text-xl font-semibold my-3'>or</p>
            <h1 className='text-2xl font-semibold w-[50%] text-center bg-[#3a3a3a] p-2 rounded-sm cursor-pointer'
              onClick={() => {
                navigate('/streaming')
              }}
            >
              Create Stream
            </h1>
          </div>
        )
      }
    </div>
  )
}

export default Stream
