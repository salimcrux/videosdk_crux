<?php
        session_start();
/*
        $clegid = $_SESSION["current_video_leg_id"];
        if($clegid == $_GET["clegid"]){
                //header("location: https://cifuat.cruxvoice.in/webphone/");
        }else{
                $_SESSION["current_video_leg_id"] = $_GET["clegid"];
        }
*/
        $mode = isset($_GET['mode']) ? $_GET['mode'] : '';
        $token = isset($_GET['token']) ? $_GET['token'] : '';
        $roomId = isset($_GET['roomid']) ? $_GET['roomid'] : '';
        $pName = isset($_GET['pName']) ? $_GET['pName'] : '';
        $pid = isset($_GET['pid']) ? $_GET['pid'] : '';        
        $title = isset($_GET['title']) ? $_GET['title'] : '';
        $redirectUrl = isset($_GET['redirectUrl']) ? $_GET['redirectUrl'] : '';
?>
<!doctype html>
<html lang="en">
        <head>
                <meta charset="utf-8"/>                
                <meta name="viewport" content="width=device-width,initial-scale=1"/>
                <meta name="theme-color" content="#000000"/>
                <meta name="description" content="Web site created using create-react-app"/>                
                <link rel="manifest" href="./manifest.json"/>
                <title>React App</title>
                <script>
                window.APP_CONFIG={
                        token: "<?php echo htmlspecialchars($token); ?>",
                        roomId: "<?php echo htmlspecialchars($roomId); ?>",
                        mode: "<?php echo htmlspecialchars($mode); ?>",
                        title: "<?php echo htmlspecialchars($title); ?>",
                        pName: "<?php echo htmlspecialchars($cname); ?>",
                        pid: "<?php echo htmlspecialchars($pid); ?>",                        
                        redirectUrl: "<?php echo $redirectUrl; ?>",
                        vbgUrl:"IPRU_AGENT_BG_1.jpeg",
                        captureImgSubmitApi: "/webphone/video/api/save_image/", 
                        promoUrl:"Infographics.mp4",  
                        promoText:"Promo Text here ....", 
                        clientRaiseHandBtn:false,
                        clientScreenShareBtn:false,
                        clientParticipantsBtn:false,
                        skipJoinScreenClient: false, 
                        skipJoinScreenAgent: true,
                }
                </script>
                <script defer="defer" src="./static/js/main.6aeea341.js"></script>
                <link href="./static/css/main.4651ea20.css" rel="stylesheet">
        </head>
        <body>
                <noscript>You need to enable JavaScript to run this app.</noscript>
                <div id="root"></div>
        </body>
</html>