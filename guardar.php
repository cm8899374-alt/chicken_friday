<?php
include("conexion.php");

$nombre = $_POST['nombre'];
$email = $_POST['email'];
$telefono = $_POST['telefono'];
$direccion = $_POST['direccion'];

$stmt = $conexion->prepare("INSERT INTO usuario (nombre, email, telefono, direccion) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssss", $nombre, $email, $telefono, $direccion);

if ($stmt->execute()) {
    echo "¡Listo! Tus datos se guardaron.";
} else {
    echo "Error: " . $stmt->error;
}

$stmt->close();
$conexion->close();
?>