<?php
        // Allow from any origin
        header("Access-Control-Allow-Origin: *");
        header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
        header("Access-Control-Allow-Headers: Content-Type, Authorization");
        header('Content-Type: application/json');

        // Handle preflight (OPTIONS) requests
        if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
                http_response_code(200);
                exit();
        }

        session_start();

        // $upload_dir = __DIR__ . '/pics';
        $upload_dir = 'D:\xampp\htdocs\videosdk_crux_new\pics';
        //$upload_dir = '/var/www/web/cif.cruxvoice.in/webphone/video/pics';

        // Get the posted data
        $data = json_decode(file_get_contents('php://input'), true);

        // Extract the parameters
        $clegid = $data['clegid'];
        $roomid = $data['roomid'];
        $base64Image = $data['image'];

        if(!isset($_SESSION['pic_'.$clegid])) {
                $_SESSION['pic_'.$clegid] = 1;
                //$_SESSION['pic_'.$clegid] = (int)$_SESSION['pic_'.$clegid]++;
        } else {
                $_SESSION['pic_'.$clegid] += 1;
        }

        $base64_string = $base64Image;

        // Decode the base64 image if save in .png, .jpeg
        if (strpos($base64_string, 'base64,') !== false) {
                $base64_string = explode('base64,', $base64_string)[1];
        }

        $imageData = base64_decode($base64_string);

        // Create a unique filename using the user ID and title
        $filename = $upload_dir.'/'. preg_replace('/\s+/', '',$clegid.  '_' . $roomid).'_'.$_SESSION['pic_'.$clegid] . '.png';

        // Save the image to the 'pics' folder
        if (file_put_contents($filename, $imageData)) {
            // Return success response
            echo json_encode(['status' => 'success', 'message' => 'Image uploaded successfully', 'filename' => basename($filename)]);
        } else {
            // Return error response
            echo json_encode(['status' => 'error', 'message' => 'Failed to upload image']);
        }
?>
