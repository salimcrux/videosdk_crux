import React, { useEffect, useRef, useState, Suspense } from "react";
import { MeetingProvider } from "@videosdk.live/react-sdk";
import { LeaveScreen } from "./components/screens/LeaveScreen";
import { JoiningScreen } from "./components/screens/JoiningScreen";
import { MeetingContainer } from "./meeting/MeetingContainer";
import { MeetingAppProvider } from "./context/MeetingAppContext";
import WaitingToJoinScreen from "./components/screens/WaitingToJoinScreen";
import { participantModes } from "./utils/common";
import getConfig from "./config";

const App = () => {
  const [clegId, setClegId] = useState("");
  const [token, setToken] = useState("");
  const [meetingId, setMeetingId] = useState("");
  const [participantName, setParticipantName] = useState("");
  const [micOn, setMicOn] = useState(false);
  const [outputmicOn, setOutputMicOn] = useState(false);
  const [webcamOn, setWebcamOn] = useState(false);
  const [selectedMic, setSelectedMic] = useState({ id: null });
  const [selectedWebcam, setSelectedWebcam] = useState({
    id: null,
    facingMode: "user", // ✅ Default to front camera
  });
  const [RedirectUrl, setRedirectUrl] = useState("");
  const [BgUrl, setBgUrl] = useState("");

  const [isMeetingStarted, setMeetingStarted] = useState(false);
  const [isMeetingLeft, setIsMeetingLeft] = useState(false);
  const [raisedHandsParticipants, setRaisedHandsParticipants] = useState([]);
  const [skipJoinScreenClient, setskipJoinScreenClient] = useState("");
  const [skipJoinScreenAgent, setskipJoinScreenAgent] = useState("");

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
      const persisted = raisedHandsParticipants.filter(
        ({ raisedHandOn }) => parseInt(raisedHandOn) + 15000 > parseInt(now)
      );
      if (raisedHandsParticipants.length !== persisted.length) {
        setRaisedHandsParticipants(persisted);
      }
    };

    useEffect(() => {
      const interval = setInterval(_handleRemoveOld, 1000);
      return () => clearInterval(interval);
    }, []);

    return { participantRaisedHand };
  };

  const url = new URL(window.location.href);
  const searchParams = new URLSearchParams(url.search);
  // const participantMode  = searchParams.get("mode");
  const participantMode = getConfig().mode;

  // console.log('current modeee :'+participantMode);

  const isMobile = window.matchMedia("only screen and (max-width: 768px)").matches;

  // Load URL query parameters on mount
  useEffect(() => {
    setToken(getConfig().token);
    setMeetingId(getConfig().roomId);
    setParticipantName(getConfig().pName);
    setClegId(getConfig().pid);
    setRedirectUrl(getConfig().redirectUrl);
    setskipJoinScreenClient(getConfig().skipJoinScreenClient);
    setskipJoinScreenAgent(getConfig().skipJoinScreenAgent);
    // setClegId(getConfig().clegId);
    
    
    // setToken(searchParams.get("token"));
    // setMeetingId(searchParams.get("roomid"));
    // setParticipantName(searchParams.get("cname"));
    // setClegId(searchParams.get("clegid"));
    // setRedirectUrl(searchParams.get("redirect_url"));
    setBgUrl(searchParams.get("bgurl"));
  }, []);

  const [mode, setMode] = useState("SEND_AND_RECV"); // fallback mode

let agentMode = "";
let clientMode = "";
if (skipJoinScreenAgent && skipJoinScreenClient) {
  agentMode = "AGENT";
  clientMode = "CLIENT";
} else if (skipJoinScreenAgent) {
  agentMode = "AGENT";
  clientMode = "";
} else if (skipJoinScreenClient) {
  agentMode = "";
  clientMode = "CLIENT";
} 

  return (
    <>
      {isMeetingStarted ||
      // ( ( (skipJoinScreenAgent ? "AGENT" : skipJoinScreenClient ? "CLIENT" : '') === "AGENT" ||
      // (skipJoinScreenAgent ? "AGENT" : skipJoinScreenClient ? "CLIENT" : '') === "CLIENT") && clegId && meetingId && token && !isMeetingLeft) ? (
      // ((participantMode === effectiveParticipantMode || participantMode === "AGENT") && clegId && meetingId && token && !isMeetingLeft) ? (
      ( (participantMode === agentMode || participantMode === clientMode) && clegId && meetingId && token && !isMeetingLeft) ? (
        <MeetingAppProvider
          clegId={clegId}
          BgUrl={BgUrl}
          selectedMic={selectedMic}
          selectedWebcam={selectedWebcam}
          initialMicOn={participantMode === participantModes.STEALTH ? false : micOn}
          initialWebcamOn={participantMode === participantModes.STEALTH ? false : webcamOn}
          participantMode={participantMode}
        >
          <MeetingProvider
            config={{
              meetingId,
              participantId: clegId,
              micEnabled: participantMode === participantModes.STEALTH ? false : micOn,
              webcamEnabled: participantMode === participantModes.STEALTH ? false : webcamOn,
              name: participantName || "TestUser",
              multiStream: false,
              metaData: {
                mode: participantMode,
                clegId: clegId,
              },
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
        <LeaveScreen
          setIsMeetingLeft={setIsMeetingLeft}
          isMeetingLeft={isMeetingLeft}
          RedirectUrl={RedirectUrl}
        />
      ) : (
        <Suspense fallback={<WaitingToJoinScreen />}>
          <JoiningScreen
            participantName={participantName}
            meetingId={meetingId}
            clegId={clegId}
            participantId={clegId}
            setParticipantName={setParticipantName}
            setMeetingId={setMeetingId}
            setToken={setToken}
            setMicOn={setMicOn}
            micEnabled={participantMode === participantModes.STEALTH ? false : micOn}
            webcamEnabled={participantMode === participantModes.STEALTH ? false : webcamOn}
            setSelectedMic={setSelectedMic}
            setSelectedWebcam={setSelectedWebcam}
            setWebcamOn={setWebcamOn}
            onClickStartMeeting={() => setMeetingStarted(true)}
            startMeeting={isMeetingStarted}
            setIsMeetingLeft={setIsMeetingLeft}
          />
        </Suspense>
      )}
    </>
  );
};

export default App;
