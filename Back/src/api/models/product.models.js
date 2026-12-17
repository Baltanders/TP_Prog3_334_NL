// Modelos de Sequelize y sus relaciones.
import { DataTypes } from "sequelize";
import sequelize from "../database/db.js";
import { CATEGORIAS } from "../config/constantes.js";

// DECIMAL vuelve como texto desde MySQL: lo pasamos a número para el JSON.
const decimal = campo => ({
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    get() {
        const valor = this.getDataValue(campo);
        return valor === null || valor === undefined ? valor : Number(valor);
    }
});

export const Producto = sequelize.define("Producto", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    precio: decimal("precio"),
    categoria: { type: DataTypes.ENUM(...CATEGORIAS), allowNull: false },
    imagen: { type: DataTypes.STRING(255), allowNull: false },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: "productos", underscored: true });

export const Usuario = sequelize.define("Usuario", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(100), allowNull: false },
    es_admin: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, {
    tableName: "usuarios",
    underscored: true,
    // Nunca devolver el hash de la contraseña en un JSON.
    defaultScope: { attributes: { exclude: ["password"] } },
    scopes: { conPassword: { attributes: { include: ["password"] } } }
});

export const Venta = sequelize.define("Venta", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    cliente: { type: DataTypes.STRING(60), allowNull: false },
    fecha: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    total: decimal("total")
}, { tableName: "ventas", underscored: true });

// Tabla intermedia de la relación muchos a muchos ventas <-> productos.
export const VentaProducto = sequelize.define("VentaProducto", {
    cantidad: { type: DataTypes.INTEGER, allowNull: false },
    precio_unitario: decimal("precio_unitario")
}, { tableName: "ventas_productos", underscored: true, timestamps: false });

export const Encuesta = sequelize.define("Encuesta", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    opinion: { type: DataTypes.STRING(500), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false },
    puntuacion: { type: DataTypes.INTEGER, allowNull: false },
    recomienda: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    imagen: { type: DataTypes.STRING(255), allowNull: true },
    fecha: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: "encuestas", underscored: true });

// Registro de cada intento de inicio de sesión del back office (requisito de final).
export const LogLogin = sequelize.define("LogLogin", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    email: { type: DataTypes.STRING(150), allowNull: false },
    exitoso: { type: DataTypes.BOOLEAN, allowNull: false },
    ip: { type: DataTypes.STRING(64), allowNull: true },
    fecha: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: "logs_login", underscored: true, timestamps: false });

/* Relaciones */
Venta.belongsToMany(Producto, { through: VentaProducto, as: "productos", foreignKey: "venta_id", otherKey: "producto_id" });
Producto.belongsToMany(Venta, { through: VentaProducto, as: "ventas", foreignKey: "producto_id", otherKey: "venta_id" });

// Accesos directos a la tabla intermedia, útiles para las estadísticas.
Venta.hasMany(VentaProducto, { as: "detalle", foreignKey: "venta_id" });
VentaProducto.belongsTo(Venta, { foreignKey: "venta_id" });
Producto.hasMany(VentaProducto, { as: "detalleVentas", foreignKey: "producto_id" });
VentaProducto.belongsTo(Producto, { as: "producto", foreignKey: "producto_id" });

Venta.hasMany(Encuesta, { as: "encuestas", foreignKey: { name: "venta_id", allowNull: true } });
Encuesta.belongsTo(Venta, { foreignKey: { name: "venta_id", allowNull: true } });

Usuario.hasMany(LogLogin, { as: "logins", foreignKey: { name: "usuario_id", allowNull: true } });
LogLogin.belongsTo(Usuario, { as: "usuario", foreignKey: { name: "usuario_id", allowNull: true } });

export { sequelize };
