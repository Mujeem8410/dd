import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useParams } from "react-router-dom";

export default function PatientVideoCall() {
  const { roomId } = useParams();
  const [status, setStatus] = useState("Connecting...");
  const localVideo = useRef();
  const remoteVideo = useRef();
  const socket = useRef();
  const pc = useRef();

  useEffect(() => {
    init();
    return () => {
      socket.current?.disconnect();
      pc.current?.close();
    };
  }, []);

  async function init() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localVideo.current.srcObject = stream;

    socket.current = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");
    socket.current.emit("join-video-room", roomId);

    pc.current = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun1.l.google.com:19302" },
        {
          urls: "turn:relay1.expressturn.com:3478",
          username: "efectdemo",
          credential: "turnpassword"
        }
      ],
    });

    stream.getTracks().forEach((track) => pc.current.addTrack(track, stream));

    const remoteStream = new MediaStream();
    remoteVideo.current.srcObject = remoteStream;

    pc.current.ontrack = (event) => {
      event.streams[0].getTracks().forEach((track) => remoteStream.addTrack(track));
      console.log("🎥 Remote track received:", event.track.kind);
      setStatus("Connected");
    };

    pc.current.onicecandidate = ({ candidate }) => {
      if (candidate) socket.current.emit("ice-candidate", candidate, roomId);
    };

      socket.current.on("offer", async (data) => {
  const desc = typeof data === "string" ? JSON.parse(data) : data;
  if (!desc?.type || !desc?.sdp) return;

  try {
    // Set the remote description only if we’re not already in an offer/answer exchange
    if (pc.current.signalingState === "stable") {
      await pc.current.setRemoteDescription(new RTCSessionDescription(desc));
      const answer = await pc.current.createAnswer();
      await pc.current.setLocalDescription(answer);
      socket.current.emit("answer", pc.current.localDescription, roomId);
      console.log("✅ Answer sent");
    } else {
      console.warn("Skipping offer — not in stable state:", pc.current.signalingState);
    }
  } catch (err) {
    console.error("Offer handle error:", err);
  }
});
;

  socket.current.on("answer", async (data) => {
  const desc = typeof data === "string" ? JSON.parse(data) : data;
  if (!desc?.type || !desc?.sdp) return;
  if (pc.current.signalingState === "have-local-offer") {
    await pc.current.setRemoteDescription(new RTCSessionDescription(desc));
  } else {
    console.warn("Ignoring extra answer, state:", pc.current.signalingState);
  }
});


    socket.current.on("ice-candidate", async (candidate) => {
      try {
        await pc.current.addIceCandidate(candidate);
      } catch {}
    });

    const offer = await pc.current.createOffer();
    await pc.current.setLocalDescription(offer);
    socket.current.emit("offer", pc.current.localDescription, roomId);
  }

  return (
    <div className="h-screen bg-black flex flex-col justify-center items-center text-white">
      <h2>Patient Room: {roomId}</h2>
      <p>Status: {status}</p>
      <div className="flex gap-4 mt-4">
        <video ref={localVideo} autoPlay muted playsInline className="w-1/3 border border-green-500" />
        <video ref={remoteVideo} autoPlay playsInline controls className="w-1/3 border border-blue-500" />
      </div>
    </div>
  );
}
