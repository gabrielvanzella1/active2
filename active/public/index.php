<?php
require_once __DIR__ . '/../config/config.php';

use Controllers\HomeController;

// Router simples
$action = $_GET['action'] ?? 'index';
$controller = new HomeController();

switch ($action) {
    case 'index':
        $controller->index();
        break;
    case 'checkin':
        header('Content-Type: application/json');
        echo $controller->checkIn();
        break;
    case 'checkout':
        header('Content-Type: application/json');
        echo $controller->checkOut();
        break;
    case 'historico':
        header('Content-Type: application/json');
        echo $controller->getHistorico();
        break;
    case 'buscarFuncionario':
        header('Content-Type: application/json');
        echo $controller->buscarFuncionario();
        break;
    default:
        $controller->index();
}
