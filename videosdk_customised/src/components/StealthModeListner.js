import { useMeeting, usePubSub } from "@videosdk.live/react-sdk";
import { useEffect, useRef } from "react";
import { useMeetingAppContext } from "../context/MeetingAppContext";

const StealthModeListner = () => {
  const { setStealthParticipantArr, setWhisperModeParticipantId } =
    useMeetingAppContext();
  const mMeeting = useMeeting();
  const mMeetingRef = useRef();

  useEffect(() => {
    mMeetingRef.current = mMeeting;
  }, [mMeeting]);

  usePubSub(`STEALTH_MODE_CHANGE`, {
    onMessageReceived: ({ message }) => {
      if (message.mode === "ADD") {
        setStealthParticipantArr((prev) => {
          return [...prev, message.participantId];
        });
      } else if (message.mode === "REMOVE") {
        setStealthParticipantArr((prev) => {
          return prev.filter((id) => id !== message.participantId);
        });
        setWhisperModeParticipantId(null);
      }
    },
    onOldMessagesReceived: (messages) => {
      messages.forEach((message) => {
        if (message.message.mode === "ADD") {
          setStealthParticipantArr((prev) => {
            return [...prev, message.message.participantId];
          });
        } else if (message.message.mode === "REMOVE") {
          setStealthParticipantArr((prev) => {
            return prev.filter((id) => id !== message.message.participantId);
          });
        }
      });
    },
  });

  usePubSub(`WHISPER_MODE_CHANGE_${mMeeting?.localParticipant?.id}`, {
    onMessageReceived: (message) => {
      if (message.message.mode === "ADD") {
        setWhisperModeParticipantId({
          senderId: message.senderId,
          participantId: message.message.participantId,
        });
      } else if (message.message.mode === "REMOVE") {
        setWhisperModeParticipantId(null);
      }
    },
    onOldMessagesReceived: (messages) => {
      messages.forEach((message) => {
        if (message.message.mode === "ADD") {
          setWhisperModeParticipantId({
            senderId: message.senderId,
            participantId: message.message.participantId,
          });
        } else if (message.message.mode === "REMOVE") {
          setWhisperModeParticipantId(null);
        }
      });
    },
  });

  return <></>;
};

export default StealthModeListner;