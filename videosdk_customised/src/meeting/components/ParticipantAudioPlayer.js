import { useMeeting, useParticipant } from "@videosdk.live/react-sdk";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMeetingAppContext } from "../../context/MeetingAppContext";
import MicOffSmallIcon from "../../icons/MicOffSmallIcon";
import Lottie from "lottie-react";
import animationData from "../../static/animations/equaliser.json";
import { getTrackBackground, Range } from "react-range";

const ParticipantAudioPlayer = ({ participantId }) => {
  const { micOn, micStream, isLocal, displayName, isActiveSpeaker } =
    useParticipant(participantId);
  const [audioVolume, setAudioVolume] = useState([10]);

  const audioPlayer = useRef();

  const { whisperModeParticipantId, stealthParticipantArr } =
    useMeetingAppContext();

  useEffect(() => {
    if (!isLocal && audioPlayer.current && micOn && micStream) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(micStream.track);

      audioPlayer.current.srcObject = mediaStream;
      audioPlayer.current.play().catch((err) => {
        if (
          err.message ===
          "play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD"
        ) {
          console.error("audio" + err.message);
        }
      });
    } else {
      audioPlayer.current.srcObject = null;
    }
  }, [micStream, micOn, isLocal, participantId]);

  const animationDefaultOptions = {
    loop: true,
    autoplay: true,
    animationData: animationData,
    rendererSettings: {
      preserveAspectRatio: "xMidYMid slice",
    },
  };

  return (
    <>
      {whisperModeParticipantId && (
        <div className="h-1/5 w-1/5 bg-gray-650 rounded absolute top-4 left-4 border border-white">
          <div className=" bg-gray-800 text-white absolute top-1 left-1 py-1.5 px-2 rounded">
            <p className="text-sm">Whisper</p>
          </div>
          <div className="h-full w-full flex items-center justify-center">
            <div
              className={`z-10 flex items-center justify-center rounded-full bg-gray-800 2xl:h-[92px] h-[52px] 2xl:w-[92px] w-[52px]`}
            >
              <p className="text-2xl text-white">
                {String(displayName).charAt(0).toUpperCase()}
              </p>
            </div>
          </div>
          <div
            className={`absolute bottom-1 left-1 bg-gray-800 ${
              micOn ? "p-0" : "p-1"
            } rounded`}
          >
            {micOn ? (
              <Lottie
                loop={animationDefaultOptions.loop}
                autoplay={animationDefaultOptions.autoplay}
                animationData={animationDefaultOptions.animationData}
                rendererSettings={{
                  preserveAspectRatio:
                    animationDefaultOptions.rendererSettings
                      .preserveAspectRatio,
                }}
                style={{ height: "1.5rem", width: "1.5rem" }}
              />
            ) : (
              <MicOffSmallIcon fillcolor="white" />
            )}
          </div>
          {micOn && (
            <div className="w-1/2  absolute bottom-2 right-3">
              <div className="w-full">
                <Range
                  aria-label={`range`}
                  step={1}
                  min={0}
                  max={10}
                  values={audioVolume}
                  onChange={(values) => {
                    let value = values[0];
                    setAudioVolume([value]);
                    if (value) {
                      audioPlayer.current.volume =
                        value === 10 ? 1 : value / 100;
                    }
                  }}
                  renderTrack={({ props, children }) => (
                    <div
                      {...props}
                      style={{
                        ...props.style,
                        height: "5px",
                        width: "100%",
                        borderRadius: "6px",
                        background: getTrackBackground({
                          values: audioVolume,
                          colors: ["#F96E8C", "#393939"],
                          min: 0,
                          max: 10,
                        }),
                        cursor: "pointer",
                        position: "relative",
                      }}
                    >
                      {children}
                    </div>
                  )}
                  renderThumb={({ props }) => (
                    <div
                      aria-label={` thumb`}
                      {...props}
                      style={{
                        ...props.style,
                        height: "14px",
                        width: "14px",
                        backgroundColor: "#fff",
                        borderRadius: "9999px",
                        outline: "none",
                        cursor: "pointer",
                      }}
                    />
                  )}
                />
              </div>
            </div>
          )}
        </div>
      )}
      <audio
        id="Audio"
        autoPlay
        playsInline
        controls={false}
        ref={audioPlayer}
      />
    </>
  );
};

const ParticipantsAudioPlayer = () => {
  const { participants } = useMeeting();

  const { whisperModeParticipantId, stealthParticipantArr } =
    useMeetingAppContext();

  const participantIds = useMemo(() => {
    const regularParticipantIds = [...participants.keys()].filter(
      (participantId) => {
        return !stealthParticipantArr.includes(participantId);
      }
    );

    if (whisperModeParticipantId) {
      regularParticipantIds.push(whisperModeParticipantId.senderId);
    }

    return regularParticipantIds;
  }, [participants, stealthParticipantArr, whisperModeParticipantId]);

  return participantIds ? (
    participantIds.map((participantId) => (
      <ParticipantAudioPlayer
        key={`participant_audio_${participantId}`}
        participantId={participantId}
      />
    ))
  ) : (
    <></>
  );
};

export default ParticipantsAudioPlayer;