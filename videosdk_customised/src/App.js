import React, { useEffect, useRef, useState, Suspense } from "react";
import { MeetingProvider } from "@videosdk.live/react-sdk";
import { LeaveScreen } from "./components/screens/LeaveScreen";
import { JoiningScreen } from "./components/screens/JoiningScreen";
import { MeetingContainer } from "./meeting/MeetingContainer";
import { MeetingAppProvider } from "./context/MeetingAppContext";
import WaitingToJoinScreen from "./components/screens/WaitingToJoinScreen";
import { participantModes } from "./utils/common";

const App = () => {
  const [clegId, setClegId] = useState("");  // Salim
  const [token, setToken] = useState("");
  const [meetingId, setMeetingId] = useState("");
  const [participantName, setParticipantName] = useState("");
  const [micOn, setMicOn] = useState(false);
  const [outputmicOn, setOutputMicOn] = useState(false);  // Salim
  const [webcamOn, setWebcamOn] = useState(false);
  const [selectedMic, setSelectedMic] = useState({ id: null });
  const [selectedWebcam, setSelectedWebcam] = useState({ id: null });
  const [RedirectUrl, setRedirectUrl] = useState(""); // Salim

  const [BgUrl, setBgUrl] = useState(""); // Salim

  const [isMeetingStarted, setMeetingStarted] = useState(false);
  const [isMeetingLeft, setIsMeetingLeft] = useState(false);
  const [raisedHandsParticipants, setRaisedHandsParticipants] = useState([]);

  const useRaisedHandParticipants = () => {
    const raisedHandsParticipantsRef = useRef();

    const participantRaisedHand = (participantId) => {
      const raisedHandsParticipants = [...raisedHandsParticipantsRef.current];

      const newItem = { participantId, raisedHandOn: new Date().getTime() };

      const participantFound = raisedHandsParticipants.findIndex(
        ({ participantId: pID }) => pID === participantId
      );

      if (participantFound === -1) {
        raisedHandsParticipants.push(newItem);
      } else {
        raisedHandsParticipants[participantFound] = newItem;
      }

      setRaisedHandsParticipants(raisedHandsParticipants);
    };

    useEffect(() => {
      raisedHandsParticipantsRef.current = raisedHandsParticipants;
    }, [raisedHandsParticipants]);

    const _handleRemoveOld = () => {
      const raisedHandsParticipants = [...raisedHandsParticipantsRef.current];

      const now = new Date().getTime();

      const persisted = raisedHandsParticipants.filter(({ raisedHandOn }) => {
        return parseInt(raisedHandOn) + 15000 > parseInt(now);
      });

      if (raisedHandsParticipants.length !== persisted.length) {
        setRaisedHandsParticipants(persisted);
      }
    };

    useEffect(() => {
      const interval = setInterval(_handleRemoveOld, 1000);

      return () => {
        clearInterval(interval);
      };
    }, []);

    return { participantRaisedHand };
  };

  let url = new URL(window.location.href);
  let searchParams = new URLSearchParams(url.search);
  const participantMode = searchParams.get("mode");

  const isMobile = window.matchMedia(
    "only screen and (max-width: 768px)"
  ).matches;

  // ------------------- Added by Salim ----------------------------// 
  useEffect(() => {  
    setToken(searchParams.get("token")); // uncomment for Agent
    setMeetingId(searchParams.get("roomid"));
    setParticipantName(searchParams.get("cname"));
    setClegId(searchParams.get("clegid"));
    setRedirectUrl(searchParams.get("redirect_url"));
    setBgUrl(searchParams.get("bgurl"));
  }, []);
  // ---------------------------------------------------------------//
  const [mode, setMode] = useState("SEND_AND_RECV"); // default fallback mode
  return (
    <>
      {isMeetingStarted || (participantMode == "AGENT" && clegId && meetingId && token && !isMeetingLeft) ? (
        <MeetingAppProvider
          clegId={clegId} // Salim
          BgUrl={BgUrl} // Salim
          selectedMic={selectedMic}
          selectedWebcam={selectedWebcam}
          initialMicOn={
            participantMode === participantModes.STEALTH ? false : micOn
          }
          initialWebcamOn={
            participantMode === participantModes.STEALTH ? false : webcamOn
          }
          //initialMicOn={micOn}
          //initialWebcamOn={webcamOn}
          participantMode={participantMode}
        >
          <MeetingProvider
            config={{
              meetingId,
              participantId: clegId, 
              micEnabled:
                participantMode === participantModes.STEALTH ? false : micOn,
              webcamEnabled:
                participantMode === participantModes.STEALTH ? false : webcamOn,
              //micEnabled: micOn,
              //webcamEnabled: webcamOn,
              name: participantName ? participantName : "TestUser",
              multiStream: false,
              metaData : {
                mode : participantMode,
                clegId : clegId
              }
            }}
            token={token}
            reinitialiseMeetingOnConfigChange={true}
            joinWithoutUserInteraction={true}
          >
            <MeetingContainer
              onMeetingLeave={() => {                
                setWebcamOn(false);
                setMicOn(false);
                setMeetingStarted(false);
                setIsMeetingLeft(true);
              }}
            />
          </MeetingProvider>
        </MeetingAppProvider>
      ) : isMeetingLeft ? (
        // <LeaveScreen setIsMeetingLeft={setIsMeetingLeft} />
        <LeaveScreen setIsMeetingLeft={setIsMeetingLeft} isMeetingLeft={isMeetingLeft} RedirectUrl={RedirectUrl} />
      ) : (
        <Suspense fallback={<WaitingToJoinScreen />}>
        <JoiningScreen
          participantName={participantName}
          meetingId={meetingId} // Salim
          clegId={clegId} // Salim
          participantId={clegId} /// Salim
          setParticipantName={setParticipantName}
          setMeetingId={setMeetingId}
          setToken={setToken}
          setMicOn={setMicOn} 
          micEnabled={
            participantMode === participantModes.STEALTH ? false : micOn
          }
          webcamEnabled={
            participantMode === participantModes.STEALTH ? false : webcamOn
          }         
          //micEnabled={micOn}
          //webcamEnabled={webcamOn}
          setSelectedMic={setSelectedMic}
          setSelectedWebcam={setSelectedWebcam}
          setWebcamOn={setWebcamOn}
          onClickStartMeeting={() => {
            setMeetingStarted(true);
          }}
          startMeeting={isMeetingStarted}
          setIsMeetingLeft={setIsMeetingLeft}
        />
        </Suspense>
      )}
    </>
  );
};

export default App;
