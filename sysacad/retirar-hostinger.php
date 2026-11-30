<?php
// Ruta histórica conservada por compatibilidad. No ejecuta operaciones.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
fwrite(STDOUT, "Esta muestra técnica no incluye herramientas de modificación de servidores.\n");
