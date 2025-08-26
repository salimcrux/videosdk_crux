import React, { useEffect, useRef, useState, Suspense } from "react";
import { MeetingProvider } from "@videosdk.live/react-sdk";
import { LeaveScreen } from "./components/screens/LeaveScreen";
import { JoiningScreen } from "./components/screens/JoiningScreenN";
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
  const [webcamOn, setWebcamOn] = useState(false);
  const [RedirectUrl, setRedirectUrl] = useState("");
  const [TargetWindow, setTargetWindow] = useState("");
  const [BgUrl, setBgUrl] = useState("");
  const [customAudioStream, setCustomAudioStream] = useState(null);
  const [customVideoStream, setCustomVideoStream] = useState(null)

  const [isMeetingStarted, setMeetingStarted] = useState(false);
  const [isMeetingLeft, setIsMeetingLeft] = useState(false);
  const [raisedHandsParticipants, setRaisedHandsParticipants] = useState([]);

  // const [skipJoinScreenClient, setskipJoinScreenClient] = useState("");
  // const [skipJoinScreenAgent, setskipJoinScreenAgent] = useState("");
  
  const [JoinWithInteraction, setJoinWithInteraction] = useState("");

  const [chatEnabled, setChatEnabled] = useState("");
  const meetingTitle = getConfig().title;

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
  const participantMode = getConfig().mode;
  const isMobile = window.matchMedia("only screen and (max-width: 768px)").matches;

  useEffect(() => {
    setToken(getConfig().token);
    setMeetingId(getConfig().roomId);
    setParticipantName(getConfig().pName);
    setClegId(getConfig().pid);
    setRedirectUrl(getConfig().redirectUrl);
    setTargetWindow(getConfig().targetWindow);
    setJoinWithInteraction(
      typeof getConfig().JoinWithInteraction !== 'undefined'
        ? getConfig().JoinWithInteraction === false || 
        getConfig().JoinWithInteraction === "false" ||
        getConfig().JoinWithInteraction === ""
          ? false
          : true
        : true
    );
    // setChatEnabled(searchParams.get("chatEnabled")==="false"?false:true)
    setChatEnabled(
      typeof getConfig().AllowChat !== 'undefined'
        ? getConfig().AllowChat === false || 
        getConfig().AllowChat === "false" ||
        getConfig().AllowChat === ""
          ? false
          : true
        : true
    );

    // setClegId(getConfig().clegId);
    // setToken(searchParams.get("token"));
    // setMeetingId(searchParams.get("roomid"));
    // setParticipantName(searchParams.get("cname"));
    // setClegId(searchParams.get("clegid"));
    // setRedirectUrl(searchParams.get("redirect_url"));
    setBgUrl(searchParams.get("bgurl"));
  }, []);

  const [mode, setMode] = useState("SEND_AND_RECV"); // fallback mode

  // let agentMode = "";
  // let clientMode = "";
  // if (skipJoinScreenAgent && skipJoinScreenClient) {
  //   agentMode = "AGENT";
  //   clientMode = "CLIENT";
  // } else if (skipJoinScreenAgent) {
  //   agentMode = "AGENT";
  //   clientMode = "";
  // } else if (skipJoinScreenClient) {
  //   agentMode = "";
  //   clientMode = "CLIENT";
  // } 

  return (
    <>
      <MeetingAppProvider
          clegId={clegId}
          BgUrl={BgUrl}
          initialMicOn={participantMode === participantModes.STEALTH ? false : micOn}
          initialWebcamOn={participantMode === participantModes.STEALTH ? false : webcamOn}
          participantMode={participantMode}
        >
      {isMeetingStarted ||      
      // ((participantMode === "AGENT") && clegId && meetingId && token && !isMeetingLeft) ? (
      // ( (participantMode === agentMode || participantMode === clientMode) && clegId && meetingId && token && !isMeetingLeft) ? (
      // (((participantMode === "AGENT" ) || (participantMode === "CLIENT" && !JoinWithInteraction)) && clegId && meetingId && token && !isMeetingLeft) ? (
      (( (participantMode === "AGENT" && !JoinWithInteraction) || (participantMode === "CLIENT" && !JoinWithInteraction)) && clegId && meetingId && token && !isMeetingLeft) ? (      
          <MeetingProvider
            config={{
              meetingId,
              participantId: clegId,
              micEnabled: participantMode === participantModes.STEALTH ? false : micOn,
              webcamEnabled: participantMode === participantModes.STEALTH ? false : webcamOn,
              name: participantName || "TestUser",
              multiStream: false,
              customCameraVideoTrack: customVideoStream,
              customMicrophoneAudioTrack: customAudioStream,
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
              chatEnabled={chatEnabled}
              onMeetingLeave={() => {
                setWebcamOn(false);
                setMicOn(false);
                setMeetingStarted(false);
                setIsMeetingLeft(true);
              }}
            />
          </MeetingProvider>
      ) : isMeetingLeft ? (
        <LeaveScreen
          setIsMeetingLeft={setIsMeetingLeft}
          isMeetingLeft={isMeetingLeft}
          RedirectUrl={RedirectUrl}
          TargetWindow={TargetWindow}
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
            setWebcamOn={setWebcamOn}
            onClickStartMeeting={() => setMeetingStarted(true)}
            startMeeting={isMeetingStarted}
            setIsMeetingLeft={setIsMeetingLeft}
            customAudioStream={customAudioStream}
            customVideoStream={customVideoStream}
            setCustomAudioStream={setCustomAudioStream}
            setCustomVideoStream={setCustomVideoStream}
            meetingTitle={meetingTitle}
          />
        </Suspense>
      )}
      </MeetingAppProvider>
    </>
  );
};

export default App;
