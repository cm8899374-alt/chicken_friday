<?php
$conexion = new mysqli("localhost", "root", "", "chicken_friday_db");
if ($conexion->connect_error) {
    die("Error de conexión");
}
?>