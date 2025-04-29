<?php
        session_start();

        $clegid = $_SESSION["current_video_leg_id"];
        if($clegid == $_GET["clegid"]){
                header("location: https://cif.cruxvoice.in/webphone/");
        }else{
                $_SESSION["current_video_leg_id"] = $_GET["clegid"];
        }
?>
<!doctype html>
<html lang="en">
        <head>
            <meta charset="utf-8"/>
            <link rel="icon" href="/webphone/video/build/favicon.ico"/>
            <meta name="viewport" content="width=device-width,initial-scale=1"/>
            <meta name="theme-color" content="#000000"/>
            <meta name="description" content="Web site created using create-react-app"/>
            <link rel="apple-touch-icon" href="/webphone/video/build/logo192.png"/>
            <link rel="manifest" href="/webphone/video/build/manifest.json"/>
            <title>React App</title>
            <script>
                window.APP_CONFIG={vbgUrl:"../imgs/IPRU_AGENT_BG_1.jpeg",
                featureFlag:false,
                saveImgUrl:"https://<?php echo $udb; ?>.cruxvoice.in/webphone/video/api/save_image/",
                promoUrl:"https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                promoText:"Promo Text ...."}
            </script>
            <script defer="defer" src="/webphone/video/build/static/js/main.8402c61f.js"></script>
            <link href="/webphone/video/build/static/css/main.2188b0a5.css" rel="stylesheet">
        </head>
        <body>
                <noscript>You need to enable JavaScript to run this app.</noscript>
                <div id="root"></div>
        </body>
</html>