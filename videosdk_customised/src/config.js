const getConfig = () => {
    return window.APP_CONFIG || {
        vbgUrl: "IPRU_AGENT_BG_1.jpeg", // Fallback value
        featureFlag: false,
        // saveImgUrl: "http://localhost:3000/videosdk_crux/api/save_image/",
        captureImgSubmitApi: "/webphone/video/api/save_image/",
        promoUrl: "Infographics.mp4",
        promoText: "Promo Text ....",
        // clientRaiseHandBtn: true,
        AllowRaiseHand: false,
        AllowScreenShare: false,
        ParticipantPanelView: false,

        JoinWithInteraction: "",

        skipJoinScreenClient: false, 
        skipJoinScreenAgent: true,          
        mode: "CLIENT"
    };
  };
  
  export default getConfig;
  