<?php
        session_start();

        $clegid = $_SESSION["current_video_leg_id"];
        if($clegid == $_GET["clegid"]){
                header("location: https://cifuat.cruxvoice.in/webphone/");
        }else{
                $_SESSION["current_video_leg_id"] = $_GET["clegid"];
        }
?>
<!doctype html>
<html lang="en">
        <head>
                <meta charset="utf-8"/>
                <link rel="icon" href="/webphone/video/build_new/favicon.ico"/>
                <meta name="viewport" content="width=device-width,initial-scale=1"/>
                <meta name="theme-color" content="#000000"/>
                <meta name="description" content="Web site created using create-react-app"/>
                <link rel="apple-touch-icon" href="/webphone/video/build_new/logo192.png"/>
                <link rel="manifest" href="/webphone/video/build_new/manifest.json"/>
                <title>React App</title>
                <script>
                window.APP_CONFIG={
                        vbgUrl:"/webphone/video/imgs/IPRU_AGENT_BG_1.jpeg",
                        featureFlag:!1,saveImgUrl:"/webphone/video/api/save_image/",
                        promoUrl:"/webphone/video/imgs/Infographics.mp4",
                        promoText:"Promo Text here ....",
                        clientRaiseHandBtn:false,
                        clientScreenShareBtn:false,
                        clientParticipantsBtn:false,        
                }
                </script>
                </script><script defer="defer" src="/webphone/video/build_new/static/js/main.201d1599.js"></script>
                <link href="/webphone/video/build_new/static/css/main.2188b0a5.css" rel="stylesheet">
        </head>
        <body>
                <noscript>You need to enable JavaScript to run this app.</noscript>
                <div id="root"></div>
        </body>
</html>