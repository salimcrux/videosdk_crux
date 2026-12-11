import React, { useEffect, useRef, useState, Suspense } from "react";
import { MeetingProvider } from "@videosdk.live/react-sdk";
import { LeaveScreen } from "./components/screens/LeaveScreen";
import { JoiningScreen } from "./components/screens/JoiningScreenN";
import { MeetingContainer } from "./meeting/MeetingContainer";
import { MeetingAppProvider } from "./context/MeetingAppContext";
import WaitingToJoinScreen from "./components/screens/WaitingToJoinScreen";
import { participantModes } from "./utils/common";
import { validateMeeting } from "./api";
import NotAuthorized from "./components/screens/NotAuthorized";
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
  const [JoinWithInteraction, setJoinWithInteraction] = useState("");
  const [chatEnabled, setChatEnabled] = useState("");
  const meetingTitle = getConfig().title;

  const [camPermissionN, setcamPermissionN] = useState("");
  const [micPermissionN, setmicPermissionN] = useState("");
  const [camMandatoryN, setcamMandatoryN] = useState("");
  const [micMandatoryN, setmicMandatoryN] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(null); // null = loading, true = ok, false = not authorized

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
    setBgUrl(searchParams.get("bgurl"));
    setcamMandatoryN(
      typeof getConfig().camMandatory !== 'undefined'
        ? getConfig().camMandatory === false || 
        getConfig().camMandatory === "false" ||
        getConfig().camMandatory === ""
          ? false
          : true
        : true
    );
    setmicMandatoryN(
      typeof getConfig().micMandatory !== 'undefined'
        ? getConfig().micMandatory === false || 
        getConfig().micMandatory === "false" ||
        getConfig().micMandatory === ""
          ? false
          : true
        : true
    );
  }, []);

  const [mode, setMode] = useState("SEND_AND_RECV"); // fallback mode

  // Check Token And MeetingID
  // -----------------------------------------------------------------------------------
  console.log("Token: "+ token);
  // console.log("MeetingId: "+ meetingId);
    
  useEffect(() => {
    const checkAuth = async () => {
      // Case 1: token or meetingId missing
      if (!token || !meetingId) {
        setIsAuthorized(false);
        return;
      }

      try {
        setIsAuthorized(null); // show "Checking..." while validating
        const valid = await validateMeeting({
          roomId: meetingId,
          token,
        });
        // console.log("Validating meeting:", valid);
        setIsAuthorized(valid ? true : false);
      } catch (err) {
        console.error("Error validating meeting:", err);
        setIsAuthorized(false);
      }
    };

    // Only run after the config has been loaded at least once
    if (token !== undefined || meetingId !== undefined) {
      checkAuth();
    }
  }, [token, meetingId]);

  // -----------------------------------------------------------------------------
  
  // By Salim
  useEffect(() => {
    if (camMandatoryN) {
      // Check camera permission status
      navigator.permissions.query({ name: "camera" }).then((res) => {       
        if (res.state === "granted") {
          setcamPermissionN(true);
        } else {
          setcamPermissionN(false);
        }
      })
      .catch((err) => {
        console.error("Error checking camera permission:", err);
      });
    } else {
      // console.log("camPermissionN: ",camPermissionN);
      // setcamPermissionN(true);
    }

    if (micMandatoryN) {
      // Check microphone denied status
      navigator.permissions.query({ name: "microphone" }).then((res) => {        
        if (res.state === "granted") {
          setmicPermissionN(true);
        } else {
          setmicPermissionN(false);
        }
      })
      .catch((err) => {
        console.error("Error checking Microphone permission:", err);
      });
    } else {
      // console.log("micPermissionN: ",micPermissionN);
      // if not mandatory, treat as allowed
      // setmicPermissionN(true);
    }
  }, [camMandatoryN, micMandatoryN]); 
  
  // console.log("App camPermission: "+camPermissionN);
  // console.log("App micPermission: "+micPermissionN);
  // console.log("App isMeetingLeft: "+isMeetingLeft);

  return (
    <>
    {isAuthorized === null ? (
      <div></div>
    ) : !isAuthorized ? (
      <NotAuthorized />
    ) : (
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
      // (( (participantMode === "AGENT" && !JoinWithInteraction) || (participantMode === "CLIENT" && !JoinWithInteraction)) && clegId && meetingId && token && !isMeetingLeft && (!camMandatoryN || camPermissionN) && (!micMandatoryN || micPermissionN)) ? (      
      (( (participantMode === "AGENT" && !JoinWithInteraction) || (participantMode === "CLIENT" && !JoinWithInteraction) || (participantMode === "STEALTH" || (participantMode === "SCREENSHARE" && !JoinWithInteraction))) && clegId && meetingId && token && !isMeetingLeft && (!camMandatoryN || camPermissionN) && (!micMandatoryN || micPermissionN)) ? (      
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
              mode : participantMode === participantModes.STEALTH ? "RECV_ONLY" : "SEND_AND_RECV",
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
    )}
    </>
  );
};

export default App;
