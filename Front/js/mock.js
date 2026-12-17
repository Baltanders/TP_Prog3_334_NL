// Productos de prueba. Solo se usan si CONFIG.USAR_MOCK es true.
// El producto 5 está inactivo a propósito: no debe verse en el cliente.
const PRODUCTOS_MOCK = [
    {
        "id": 1,
        "nombre": "Martillo carpintero 500 g",
        "precio": 8900,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 2,
        "nombre": "Destornillador Phillips PH2",
        "precio": 3200,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 3,
        "nombre": "Taladro percutor 750 W",
        "precio": 89500,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 4,
        "nombre": "Llave inglesa 10\"",
        "precio": 11200,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 5,
        "nombre": "Pinza universal 8\"",
        "precio": 9800,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": false
    },
    {
        "id": 6,
        "nombre": "Sierra de mano 22\"",
        "precio": 15400,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 7,
        "nombre": "Nivel de aluminio 60 cm",
        "precio": 12600,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 8,
        "nombre": "Cinta métrica 5 m",
        "precio": 5400,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 9,
        "nombre": "Juego de llaves combinadas x12",
        "precio": 38900,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 10,
        "nombre": "Amoladora angular 115 mm",
        "precio": 74900,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 11,
        "nombre": "Serrucho de costilla",
        "precio": 13900,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 12,
        "nombre": "Atornillador inalámbrico 12 V",
        "precio": 96500,
        "categoria": "herramientas",
        "imagen": "img/productos/herramienta.svg",
        "activo": true
    },
    {
        "id": 13,
        "nombre": "Tornillos autoperforantes x100",
        "precio": 4300,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 14,
        "nombre": "Tarugos Fischer 8 mm x50",
        "precio": 3100,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 15,
        "nombre": "Clavos punta París 2\" (1 kg)",
        "precio": 3900,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 16,
        "nombre": "Lija al agua grano 220",
        "precio": 650,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 17,
        "nombre": "Cinta aisladora 20 m",
        "precio": 1200,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 18,
        "nombre": "Silicona transparente 280 ml",
        "precio": 5600,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 19,
        "nombre": "Disco de corte 115 mm",
        "precio": 1900,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 20,
        "nombre": "Mechas para metal x13",
        "precio": 16800,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 21,
        "nombre": "Pegamento de contacto 250 ml",
        "precio": 4700,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 22,
        "nombre": "Teflón 3/4\"",
        "precio": 900,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 23,
        "nombre": "Precintos plásticos x100",
        "precio": 2600,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    },
    {
        "id": 24,
        "nombre": "Guantes de trabajo",
        "precio": 3800,
        "categoria": "consumibles",
        "imagen": "img/productos/consumible.svg",
        "activo": true
    }
];
