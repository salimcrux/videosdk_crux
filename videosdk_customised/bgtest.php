<!DOCTYPE html>
<html lang="en">
	<head>
		<meta charset="UTF-8">
                <meta http-equiv="X-UA-Compatible" content="ie=edge">
                <meta name="viewport" content="width=device-width, height=device-height, initial-scale=1.0, maximum-scale=1.0, user-scalable=0">
                <title>ICICI Prudential Life Insurance : Join Video Call</title>

                <meta charset="UTF-8">
                <meta http-equiv="X-UA-Compatible" content="ie=edge">
                <meta name="viewport" content="width=device-width, height=device-height, initial-scale=1.0, maximum-scale=1.0, user-scalable=0">

		<link rel="shortcut icon" href="https://www.iciciprulife.com/content/dam/icicipru/all/favicon.ico" />

  		<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/foundicons/3.0.0/foundation-icons.css">
		<link rel="stylesheet" href="//code.jquery.com/ui/1.13.1/themes/base/jquery-ui.css">

                <script type="text/javascript" src="/js/jquery.min.js?v=v1.10331"></script>
                <script type="text/javascript" src="https://code.jquery.com/ui/1.12.0/jquery-ui.js"></script>
                <script type="text/javascript" src="/js/jquery.uilock.min.js?ver=123"></script>

		<style>
			#vc {
 				position: absolute;
                                top:0;
                                left: 0;
                                width: 100%;
                                height: 100%;
				overflow:hidden;
				background:url(imgs/ipru_loader_final.gif) center center no-repeat;
			}
            #loadingtext {
                margin: 3rem;
            position: absolute;
            top: 0;
            left: 0;
            bottom: 0;
            z-index: -1;            
            color: #c6afaf;
                }
		</style>
		<script>
        </script>
	</head>
	<body style="background-color:#ffffff" onload="window.setInterval(checkNetwork, 2000)">
		<div style="position: fixed; left: 10px; top: 10px; z-index:1300; width:100%">
		<img src="/vc/imgs/ipru_logo_t.png"  /> 
		<span style="position:absolute; top:3px; left:62px; font-size:20px; font-family:"calibri">Meeting Title</span></div>
		<div id="vc">
			<span id="loadertext" style="position:absolute; top:277px; left:600px;font-family:calibri">Almost there .....</span>
			<!-- <iframe id="videosdk-frame" src="<?php echo $vidUrl; ?>" width="100%" height="100%" allow="camera *; microphone *; fullscreen; display-capture; allow-same-origin; allow-presentation; encrypted-media; midi; encrypted-media " style="border: 0px;"></iframe> -->
		</div>
	</body>
</html>
