const getConfig = () => {
    return window.APP_CONFIG || {
        vbgUrl: "https://default-api.example.com", // Fallback value
        featureFlag: false,
        // saveImgUrl: "http://localhost:3000/videosdk_crux/api/save_image/",
        saveImgUrl: "https://cif.cruxvoice.in/webphone/video/api/save_image/",
        promoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        promoText: "Promo Text ...."
    };
  };
  
  export default getConfig;
  