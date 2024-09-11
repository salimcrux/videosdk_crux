<?php
	//$token1 = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhcGlrZXkiOiI2NzFmZGQwYy1iZDc1LTQ0YzUtYjlmOC0xNTZiYThiZDMzNWMiLCJwZXJtaXNzaW9ucyI6WyJhbGxvd19qb2luIiwiYWxsb3dfbW9kIl0sImlhdCI6MTY3ODcwNzcxMiwiZXhwIjoxNjc4NzE4NTEyfQ.4xWedLkv6MB3WvJ5d6Dtv0P7Ksid28JVghY092VqruY';
	//$vidUrl = 'http://localhost:3001/videosdk/?mode=CLIENT&token='.$token;

	$mode = (($_REQUEST)?$_REQUEST['mode']:"" );

	$curl = curl_init("https://rcvautonew.ipru.co/api/videosdk/get-token/");
	
	curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);	
	curl_setopt($curl, CURLOPT_POST, true);
	//curl_setopt($curl, CURLOPT_POSTFIELDS,  json_encode($data));
	curl_setopt($curl, CURLOPT_HTTPHEADER, [
  	'X-RapidAPI-Host: rcvautonew.ipru.co',
  	'Content-Type: application/json'
	]);

	$token = str_replace('"', '', curl_exec($curl) );	
	curl_close($curl);
	$vidUrl = "http://localhost:3000/videosdk/cruxcalls/build/?mode=".$mode."&token=".$token."&roomid=1kke-rpy9-er38&cname=CruxUser22&clegid=1qaz2wsx";
	//$vidUrl = "http://localhost:3000/videosdkbuild/?mode=".$mode."&token=".$token."&roomid=1kke-rpy9-er38&cname=CruxUser22&clegid=1qaz2wsx";
	//$vidUrl = "http://localhost/videosdk/receiver.html";

?>
<html>
	<head>
		<meta charset=""UTF-8 />
		<meta name="viewport" content="width=device-width, initial-scale=1.0" />
		<title>Iframe</title>
		<link rel="stylesheet" href="//code.jquery.com/ui/1.13.1/themes/base/jquery-ui.css">

		<script type="text/javascript" src="js/jquery.min.js?v=v1.10331"></script>
		<script type="text/javascript" src="https://code.jquery.com/ui/1.12.0/jquery-ui.js"></script>
		<!-- <script type="text/javascript" src="/js/jquery.uilock.min.js?ver=123"></script> -->

		<style>					
			    body{
					margin: 0; /* Remove default margin */
				}
				
				.bar {
					position: absolute;
					top: 20;
					left: 20;
					width: 40%;
					height: 40px;
					background-color: transparent;
				}	
				#rep {
					color: white;
				}
				#vc {
					position: absolute;
					top:0;
					left: 0;
					width: 100%;
					height: 100%;
					overflow:hidden;
					background:url(imgs/ipru_loader_final.gif) center center no-repeat;
					background-size: 300px 244px;
				}	
				#loadertext {
					position: fixed;
					left: 50%;
					top: 72%;
					display: block;
					font-size: 29px;
					font-weight: bold;
					transform: translate(-50%, 30%);										
					z-index: 1300;					
				}				
				@media only screen and (max-width: 768px) {
					#loadertext {
						top: 65%;
						font-size: 20px;
					}
					#vc {
						background-size: 200px 162px;
					}
				}
		</style>
		<script>
			
			//var jwt = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhcGlrZXkiOiI2NzFmZGQwYy1iZDc1LTQ0YzUtYjlmOC0xNTZiYThiZDMzNWMiLCJwZXJtaXNzaW9ucyI6WyJhbGxvd19qb2luIiwiYWxsb3dfbW9kIl0sImlhdCI6MTY3ODM3NTUxMSwiZXhwIjoxNjc4Mzg2MzExfQ.EDEVNuQvqnuwCg1PuU_bRzUpPp_KD3vBd4DXUbQa5qM';
			var roomid = 'qbx5-iwsm-q8bq';
			var cname = 'Salim Qur';
			var clegid = 'sdfsdf';
			var type;	
			
			function init() {
				$("#loadertext").hide();				
			}
			
			function send_to_vidsdk(mess) {
				//const iframeWindow = document.getElementById('fr').contentWindow;
				//const iframeDocument = document.getElementById('fr').contentDocument;
				//const iframeHeading = iframeDocument.querySelector("h1");
				//iframeHeading.textContent = 'This has been changed';
				// var newmess = {
				// 	type: 'promo',
				// 	message: 'This is test message'
				// }
				
				// const event = new CustomEvent('infoGraph', { 
				// 	detail: { 
				// 		type: 'promo',
				// 		info: 'This is Test Message 2',
				// 		url: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4'
				// 	}
				// }); 
				// document.getElementById('fr').contentWindow.postMessage(event, "");
				
				document.getElementById('videosdk-frame').contentWindow.postMessage(mess, "*");
			}

			window.addEventListener("message", function(event) {
				//if(message.origin.indexOf("domain2.local") > 0) {
				//if (event.origin == "http://localhost") {
					type = event.data.type;	
					if(type == "meetingjoined") {
						send_to_vidsdk({
							type: 'promographic',
							info: '<h1>This is Test Message 222</h2>',
							url: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4'
						});
						send_to_vidsdk({
							type: 'virtualBG',
							data: {
								vbgUrl: 'https://cdn.videosdk.live/virtual-background/san-fran.jpeg'
							}
						});
					}					
					console.log(event.data.info);
					document.getElementById('rep').innerHTML = event.data.info;					
				//}
			});			

			let other = null;
			let features = 'menubar=yes,location=yes,resizable=yes,scrollbars=yes,status=yes,width=900';

			// document.getElementById('btnVid').addEventListener('click', (e)=>{
			// 	let url = '<?php echo $vidUrl ?>';	
			// 	let elem = document.getElementById("fr").src=url;	
			// 	let other = window.open(elem, '_blank');	
			// 	other.focus();							
			// });

			function openVidsdk(vidUrl) {
				//let url = '<?php //echo $vidUrl ?>';	
				let elem = document.getElementById("fr").src=vidUrl;	
				let other = window.open(elem, '_blank');	
				other.focus();
			}			
		</script>
	</head>
	<body>
	
		<div id="vc">	
			<span id="loadertext">Almost there .....</span>
			<iframe 
				id="videosdk-frame" 
				src="<?php echo $vidUrl; ?>" 
				width="100%" 
				height="100%" 
				allow="camera *; microphone *; fullscreen; display-capture; encrypted-media; midi; encrypted-media " 
				style="border: 0px;"
				onload="init()"
				>
			</iframe>
		</div>


		<div class="bar">			
			<button id="btnVid" onclick="openVidsdk('<?php echo $vidUrl ?>')">Open Vid SDK in new tab</button>&nbsp;&nbsp;
			<?php 
			if($mode == 'CLIENT') { ?>
			<button id="btnVid" onclick="send_to_vidsdk({
						type: 'promographic',
						info: 'This is Test Message 1',
						url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
					})">Change Infographics 1</button>&nbsp;&nbsp;
			<button id="btnVid" onclick="send_to_vidsdk({
						type: 'promographic',
						info: 'This is Test Message 212',
						url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4'
					})">Change Infographics 2</button>&nbsp;&nbsp;
			
			<?php } ?>
			<?php 
			if($mode == 'AGENT') { ?>
				<button id="btnVid" onclick="send_to_vidsdk({
					type: 'virtualBG',
					data: {
						vbgUrl: 'https://cdn.videosdk.live/virtual-background/san-fran.jpeg'
					}
				})">Change Agent Virtual Background</button>&nbsp;&nbsp;
			<?php } ?>
			<h3 id='rep'>Test</h3>
		</div>

		
	</body>
</html>

