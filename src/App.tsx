import Anthropic from "@anthropic-ai/sdk";
import React, { useState, useCallback, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Treemap,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const client = new Anthropic({
  apiKey: process.env.REACT_APP_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
});

// ─────────────────────────────────────────────────────────────
// DESIGN TOKENS — Estética Corporativa Agroclimatica
// ─────────────────────────────────────────────────────────────
const C = {
  // Brand greens
  g900: "#0a2e1a",
  g700: "#155e2e",
  g600: "#166534",
  g500: "#15803d",
  g400: "#22c55e",
  g300: "#4ade80",
  g200: "#bbf7d0",
  g50: "#f0fdf4",
  // Ambers / warm
  a700: "#92400e",
  a600: "#b45309",
  a500: "#d97706",
  a400: "#fbbf24",
  a200: "#fde68a",
  a100: "#fffbeb",
  // Reds
  r700: "#991b1b",
  r600: "#dc2626",
  r500: "#ef4444",
  r200: "#fecaca",
  r100: "#fef2f2",
  // Blues
  b700: "#1e40af",
  b600: "#2563eb",
  b500: "#3b82f6",
  b300: "#93c5fd",
  b100: "#eff6ff",
  // UI — CORPORATE PALETTE
  bg: "#f4f7f6",
  surface: "#ffffff",
  surfaceAlt: "#f8faf9",
  border: "#e1e8e7",
  borderStrong: "#c8d5d3",
  // Typography
  tx: "#0f1f14",
  txm: "#3a5244",
  txl: "#7a9e8e",
  txll: "#b0c8bf",
  // Header
  hdrBg: "#ffffff",
  hdrBorder: "#e1e8e7",
  // Active accent
  accent: "#15803d",
};

const F = "'Poppins', sans-serif";

const TT_STYLE = {
  background: C.surface,
  border: `1px solid ${C.border}`,
  borderRadius: 10,
  color: C.tx,
  fontSize: 11,
  fontFamily: F,
  boxShadow: "0 4px 16px rgba(15,31,20,0.08)",
  padding: "8px 12px",
};

// ─────────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────────

const totalConsultas = 6288,
  totalAprobadas = 4940;
const haAnalizadas = 132300,
  haAprobadas = 88100;

const mixRiesgoData = {
  consultas: [
    { name: "Bajo", value: 2641, pct: 42, fill: C.g400 },
    { name: "Medio", value: 2452, pct: 39, fill: C.a400 },
    { name: "Alto", value: 1195, pct: 19, fill: C.r500 },
  ],
  monto: [
    { name: "Bajo", value: 18487000, pct: 42, fill: C.g400 },
    { name: "Medio", value: 17164000, pct: 39, fill: C.a400 },
    { name: "Alto", value: 8365000, pct: 19, fill: C.r500 },
  ],
};

const actividadData = {
  consultas: [
    { name: "Ganadería", value: 3396, pct: 54, fill: C.a400 },
    { name: "Cultivos", value: 2892, pct: 46, fill: C.g500 },
  ],
  monto: [
    { name: "Ganadería", value: 23772000, pct: 54, fill: C.a400 },
    { name: "Cultivos", value: 20244000, pct: 46, fill: C.g500 },
  ],
};

const co2Score = 26;
const co2Emision = 24830,
  co2Captura = 18240;

const temporalData = [
  { mes: "Ene", consultas: 287, aprobadas: 201 },
  { mes: "Feb", consultas: 341, aprobadas: 258 },
  { mes: "Mar", consultas: 398, aprobadas: 311 },
  { mes: "Abr", consultas: 512, aprobadas: 404 },
  { mes: "May", consultas: 476, aprobadas: 372 },
  { mes: "Jun", consultas: 603, aprobadas: 487 },
  { mes: "Jul", consultas: 558, aprobadas: 436 },
  { mes: "Ago", consultas: 671, aprobadas: 540 },
  { mes: "Sep", consultas: 589, aprobadas: 462 },
  { mes: "Oct", consultas: 714, aprobadas: 581 },
  { mes: "Nov", consultas: 648, aprobadas: 512 },
  { mes: "Dic", consultas: 491, aprobadas: 378 },
];

const actividadTreemap = [
  { name: "Gan. Lechera", size: 1640, ha: 34800, fill: C.g600 },
  { name: "Gan. Carne", size: 1420, ha: 42600, fill: C.g500 },
  { name: "Gan. D.Prop.", size: 1080, ha: 26400, fill: C.g400 },
  { name: "Maíz", size: 960, ha: 31200, fill: C.a500 },
  { name: "Café", size: 780, ha: 24800, fill: C.a700 },
  { name: "Cacao", size: 520, ha: 18600, fill: C.a600 },
  { name: "Tomate", size: 380, ha: 9400, fill: C.r500 },
  { name: "Arroz", size: 620, ha: 14200, fill: C.b500 },
  { name: "Frijol", size: 480, ha: 11800, fill: C.b600 },
  { name: "Yuca", size: 300, ha: 7600, fill: C.b700 },
];

const actividadDpto = [
  { dpto: "San José", ganado: 520, cultivos: 420 },
  { dpto: "Alajuela", ganado: 445, cultivos: 380 },
  { dpto: "Guanacaste", ganado: 380, cultivos: 240 },
  { dpto: "Puntarenas", ganado: 310, cultivos: 218 },
  { dpto: "Heredia", ganado: 290, cultivos: 260 },
  { dpto: "Cartago", ganado: 275, cultivos: 248 },
  { dpto: "Limón", ganado: 248, cultivos: 210 },
];

const haCultivosData = [
  { cultivo: "Gan. Carne", ha: 42600, fill: C.g600 },
  { cultivo: "Gan. Leche", ha: 34800, fill: C.g500 },
  { cultivo: "Gan. D.Prop", ha: 26400, fill: C.g400 },
  { cultivo: "Maíz", ha: 31200, fill: C.a400 },
  { cultivo: "Café", ha: 24800, fill: C.a700 },
  { cultivo: "Cacao", ha: 18600, fill: C.a600 },
  { cultivo: "Arroz", ha: 14200, fill: C.b500 },
  { cultivo: "Frijol", ha: 11800, fill: C.g500 },
  { cultivo: "Tomate", ha: 9400, fill: C.r500 },
  { cultivo: "Yuca", ha: 7600, fill: C.g400 },
];
const totalHaCultivos = haCultivosData.reduce((s, d) => s + d.ha, 0);

const geneticaData = [
  { name: "Certificada", value: 4620, pct: 48, fill: C.g500 },
  { name: "Híbrida", value: 2980, pct: 31, fill: C.b500 },
  { name: "Criolla", value: 2020, pct: 21, fill: C.a400 },
];

const rendimientoData = [
  { cultivo: "Maíz", bajo: 18, medio: 52, alto: 30 },
  { cultivo: "Café", bajo: 22, medio: 44, alto: 34 },
  { cultivo: "Cacao", bajo: 31, medio: 48, alto: 21 },
  { cultivo: "Tomate", bajo: 14, medio: 38, alto: 48 },
  { cultivo: "Arroz", bajo: 25, medio: 55, alto: 20 },
  { cultivo: "Frijol", bajo: 29, medio: 46, alto: 25 },
];

const fitosanidadData = [
  { cultivo: "Gan. Carne", bajo: 45, medio: 38, alto: 17 },
  { cultivo: "Gan. Leche", bajo: 42, medio: 40, alto: 18 },
  { cultivo: "Gan. D.Prop", bajo: 40, medio: 42, alto: 18 },
  { cultivo: "Maíz", bajo: 35, medio: 42, alto: 23 },
  { cultivo: "Café", bajo: 18, medio: 38, alto: 44 },
  { cultivo: "Cacao", bajo: 22, medio: 35, alto: 43 },
  { cultivo: "Tomate", bajo: 12, medio: 28, alto: 60 },
  { cultivo: "Arroz", bajo: 40, medio: 38, alto: 22 },
  { cultivo: "Frijol", bajo: 28, medio: 44, alto: 28 },
];

const fenologiaData = [
  { cultivo: "Maíz", p10: 85, p50: 110, p90: 140 },
  { cultivo: "Café", p10: 240, p50: 300, p90: 365 },
  { cultivo: "Cacao", p10: 150, p50: 195, p90: 240 },
  { cultivo: "Tomate", p10: 65, p50: 85, p90: 110 },
  { cultivo: "Arroz", p10: 100, p50: 125, p90: 150 },
  { cultivo: "Frijol", p10: 60, p50: 80, p90: 105 },
];

const totalProductores = 1192;
const tecnificacionData = [
  { nivel: "Alt. Tecnificado", value: 215, pct: 18, fill: C.g600 },
  { nivel: "Tecnificado", value: 405, pct: 34, fill: C.g400 },
  { nivel: "Semi Tecnif.", value: 370, pct: 31, fill: C.a400 },
  { nivel: "No Tecnificado", value: 202, pct: 17, fill: C.r500 },
];
const tenenciaData = [
  { name: "Propia", value: 692, pct: 58, fill: C.g500 },
  { name: "Arrendada", value: 322, pct: 27, fill: C.b500 },
  { name: "Prestada", value: 179, pct: 15, fill: C.a400 },
];
const mipData = [
  { name: "Aplica MIP", value: 763, pct: 64, fill: C.g500 },
  { name: "No aplica MIP", value: 429, pct: 36, fill: C.r500 },
];
const areaPercentilData = [
  { p: "P10", ha: 1.2 },
  { p: "P50", ha: 8.7 },
  { p: "P90", ha: 58.4 },
];

const totalCabezas = 48320,
  totalHaPastos = 28640;
const razasData = [
  { raza: "Brahman", count: 12840, fill: C.g600 },
  { raza: "Holstein", count: 9660, fill: C.g500 },
  { raza: "Angus", count: 7248, fill: C.g400 },
  { raza: "Pardo Suizo", count: 9256, fill: C.a500 },
  { raza: "Criollo", count: 9316, fill: C.a400 },
];
const infraData = [
  { name: "Alta", value: 10808, pct: 35, fill: C.g600 },
  { name: "Media", value: 14734, pct: 48, fill: C.a400 },
  { name: "Baja", value: 5246, pct: 17, fill: C.r500 },
];
const propositoData = [
  { name: "Carne", value: 23194, pct: 48, fill: C.g600 },
  { name: "Leche", value: 14979, pct: 31, fill: C.b500 },
  { name: "Doble Prop.", value: 10147, pct: 21, fill: C.a400 },
];
const composicionHatoData = [
  { grupo: "< 1 año", machos: 210, hembras: 195, total: 405 },
  { grupo: "1–3 años", machos: 380, hembras: 420, total: 800 },
  { grupo: "> 3 años", machos: 290, hembras: 510, total: 800 },
];
const pastosMixData = [
  { pasto: "Retana", ha: 9200, fill: C.g500 },
  { pasto: "Estrella Afr.", ha: 7100, fill: C.g600 },
  { pasto: "Botón de Oro", ha: 4900, fill: C.a400 },
  { pasto: "Jaragua", ha: 3800, fill: C.a500 },
  { pasto: "Otras", ha: 3640, fill: C.txl },
];
const totalHaPastosTotal = pastosMixData.reduce((s, d) => s + d.ha, 0);
const semillaPastoData = [
  { name: "Certificada", value: 14893, pct: 52, fill: C.g500 },
  { name: "No certificada", value: 13747, pct: 48, fill: C.a400 },
];
const riegoPastoData = [
  { name: "Con riego", value: 12602, pct: 44, fill: C.b500 },
  { name: "Sin riego", value: 16038, pct: 56, fill: C.txll },
];

const climaRiskData = [
  { name: "Bajo", value: 2641, pct: 42, fill: C.g400 },
  { name: "Medio", value: 2452, pct: 39, fill: C.a400 },
  { name: "Alto", value: 1195, pct: 19, fill: C.r500 },
];
const sueloRiskData = [
  { name: "Bajo", value: 1886, pct: 30, fill: C.g400 },
  { name: "Medio", value: 3018, pct: 48, fill: C.a400 },
  { name: "Alto", value: 1384, pct: 22, fill: C.r500 },
];
const manejoRiskData = [
  { name: "Bajo", value: 3207, pct: 51, fill: C.g400 },
  { name: "Medio", value: 2138, pct: 34, fill: C.a400 },
  { name: "Alto", value: 943, pct: 15, fill: C.r500 },
];

const alertasData = [
  {
    region: "San José",
    climaticas: 142,
    edafologicas: 108,
    plagasEnf: 124,
    total: 374,
  },
  {
    region: "Alajuela",
    climaticas: 168,
    edafologicas: 91,
    plagasEnf: 121,
    total: 380,
  },
  {
    region: "Guanacaste",
    climaticas: 198,
    edafologicas: 80,
    plagasEnf: 102,
    total: 380,
  },
  {
    region: "Puntarenas",
    climaticas: 157,
    edafologicas: 107,
    plagasEnf: 118,
    total: 382,
  },
  {
    region: "Limón",
    climaticas: 133,
    edafologicas: 122,
    plagasEnf: 125,
    total: 380,
  },
];

const tipoSueloRegion = [
  { region: "San José", franco: 320, arcilloso: 248, arenoso: 142, mixto: 178 },
  { region: "Alajuela", franco: 280, arcilloso: 301, arenoso: 108, mixto: 192 },
  {
    region: "Guanacaste",
    franco: 190,
    arcilloso: 180,
    arenoso: 280,
    mixto: 141,
  },
  {
    region: "Puntarenas",
    franco: 210,
    arcilloso: 220,
    arenoso: 198,
    mixto: 160,
  },
  { region: "Heredia", franco: 290, arcilloso: 185, arenoso: 80, mixto: 175 },
  { region: "Limón", franco: 175, arcilloso: 310, arenoso: 92, mixto: 118 },
];
const vocacionRegion = [
  {
    region: "San José",
    agricola: 380,
    pecuaria: 290,
    forestal: 180,
    urbana: 38,
  },
  {
    region: "Alajuela",
    agricola: 320,
    pecuaria: 310,
    forestal: 210,
    urbana: 41,
  },
  {
    region: "Guanacaste",
    agricola: 248,
    pecuaria: 380,
    forestal: 180,
    urbana: 22,
  },
  {
    region: "Puntarenas",
    agricola: 210,
    pecuaria: 320,
    forestal: 240,
    urbana: 18,
  },
  {
    region: "Heredia",
    agricola: 290,
    pecuaria: 220,
    forestal: 155,
    urbana: 65,
  },
  { region: "Limón", agricola: 190, pecuaria: 248, forestal: 298, urbana: 14 },
];

const deforestacionPieData = [
  { name: "Deforestación", ha: 1467, pct: 58, fill: C.r600 },
  { name: "Incendio", ha: 430, pct: 17, fill: C.a500 },
  { name: "Reforestación", ha: 633, pct: 25, fill: C.g500 },
];
const origenAguaData = [
  { name: "Fuente permanente", value: 32, fincas: 381, fill: C.b500 },
  { name: "Precipitación", value: 20, fincas: 238, fill: C.b700 },
  { name: "Sin riego", value: 48, fincas: 573, fill: C.txll },
];
const totalFincasDeficit = 405;
const co2ProductoresData = [
  { name: "Alto emisor", value: 22, fill: C.r500 },
  { name: "Bajo emisor", value: 31, fill: C.g400 },
  { name: "Neutro", value: 18, fill: C.txl },
  { name: "Baja captura", value: 14, fill: C.a400 },
  { name: "Alta captura", value: 15, fill: C.g600 },
];
const territoriosData = [
  {
    id: 1,
    lat: 9.9281,
    lng: -84.0907,
    region: "San José",
    productor: "Carlos Mora",
    finca: "Finca El Roble",
    subActividad: "Gan. Carne",
    riesgo: "Medio",
    alerta: "Sequía moderada",
    monto: 8200000,
    ha: 420,
  },
  {
    id: 2,
    lat: 10.0162,
    lng: -84.2143,
    region: "Alajuela",
    productor: "María Solano",
    finca: "Finca Las Palmas",
    subActividad: "Maíz",
    riesgo: "Alto",
    alerta: "Exceso de lluvia",
    monto: 6100000,
    ha: 310,
  },
  {
    id: 3,
    lat: 10.3397,
    lng: -84.4382,
    region: "Alajuela",
    productor: "José Rodríguez",
    finca: "Hacienda San Juan",
    subActividad: "Gan. Leche",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 9400000,
    ha: 580,
  },
  {
    id: 4,
    lat: 9.8645,
    lng: -83.9191,
    region: "Cartago",
    productor: "Ana Jiménez",
    finca: "Finca La Esperanza",
    subActividad: "Papa",
    riesgo: "Medio",
    alerta: "Helada leve esperada",
    monto: 4200000,
    ha: 180,
  },
  {
    id: 5,
    lat: 10.0023,
    lng: -84.1191,
    region: "Heredia",
    productor: "Luis Vargas",
    finca: "Finca El Cafetal",
    subActividad: "Café",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 3800000,
    ha: 210,
  },
  {
    id: 6,
    lat: 10.6339,
    lng: -85.4374,
    region: "Guanacaste",
    productor: "Roberto Esquivel",
    finca: "Hacienda La Pampa",
    subActividad: "Gan. Carne",
    riesgo: "Alto",
    alerta: "Sequía severa",
    monto: 12400000,
    ha: 890,
  },
  {
    id: 7,
    lat: 10.4912,
    lng: -85.182,
    region: "Guanacaste",
    productor: "Patricia Blanco",
    finca: "Finca Santa Rosa",
    subActividad: "Gan. D.Prop.",
    riesgo: "Alto",
    alerta: "Sequía severa",
    monto: 11200000,
    ha: 760,
  },
  {
    id: 8,
    lat: 9.9833,
    lng: -84.8333,
    region: "Puntarenas",
    productor: "Diego Arias",
    finca: "Finca El Manglar",
    subActividad: "Arroz",
    riesgo: "Medio",
    alerta: "Viento fuerte costero",
    monto: 5600000,
    ha: 290,
  },
  {
    id: 9,
    lat: 9.4167,
    lng: -84.6667,
    region: "Puntarenas",
    productor: "Carmen Núñez",
    finca: "Hacienda Las Brisas",
    subActividad: "Gan. Leche",
    riesgo: "Medio",
    alerta: "Lluvia sobre normal",
    monto: 7800000,
    ha: 440,
  },
  {
    id: 10,
    lat: 10.1575,
    lng: -83.5036,
    region: "Limón",
    productor: "Andrés Castro",
    finca: "Finca Caribe Verde",
    subActividad: "Cacao",
    riesgo: "Alto",
    alerta: "Inundación potencial",
    monto: 4900000,
    ha: 260,
  },
  {
    id: 11,
    lat: 9.9903,
    lng: -83.0361,
    region: "Limón",
    productor: "Sofía Pérez",
    finca: "Finca Bananera Norte",
    subActividad: "Banano",
    riesgo: "Alto",
    alerta: "Inundación potencial",
    monto: 3200000,
    ha: 190,
  },
  {
    id: 12,
    lat: 10.4833,
    lng: -84.65,
    region: "Alajuela",
    productor: "Marco Chinchilla",
    finca: "Hacienda El Pejibaye",
    subActividad: "Gan. D.Prop.",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 8900000,
    ha: 520,
  },
  {
    id: 13,
    lat: 9.75,
    lng: -84.3333,
    region: "San José",
    productor: "Valeria Méndez",
    finca: "Finca Los Sueños",
    subActividad: "Tomate",
    riesgo: "Medio",
    alerta: "Sequía leve",
    monto: 5100000,
    ha: 240,
  },
  {
    id: 14,
    lat: 10.2833,
    lng: -84.7833,
    region: "Alajuela",
    productor: "Fernando Gutiérrez",
    finca: "Hacienda El Paraíso",
    subActividad: "Gan. Carne",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 10200000,
    ha: 640,
  },
  {
    id: 15,
    lat: 8.9824,
    lng: -83.5361,
    region: "Puntarenas",
    productor: "Isabella Torres",
    finca: "Finca Tropical Sur",
    subActividad: "Gan. Leche",
    riesgo: "Medio",
    alerta: "Lluvia sobre normal",
    monto: 6700000,
    ha: 380,
  },
  {
    id: 16,
    lat: 10.5167,
    lng: -85.6833,
    region: "Guanacaste",
    productor: "Rafael Mora",
    finca: "Finca Papagayo",
    subActividad: "Gan. Carne",
    riesgo: "Alto",
    alerta: "Sequía severa",
    monto: 13100000,
    ha: 920,
  },
  {
    id: 17,
    lat: 10.3333,
    lng: -85.1167,
    region: "Guanacaste",
    productor: "Lucía Campos",
    finca: "Hacienda Tempisque",
    subActividad: "Arroz",
    riesgo: "Alto",
    alerta: "Sequía moderada",
    monto: 7200000,
    ha: 480,
  },
  {
    id: 18,
    lat: 10.1167,
    lng: -84.9,
    region: "Puntarenas",
    productor: "Mauricio Soto",
    finca: "Finca Miramar",
    subActividad: "Gan. D.Prop.",
    riesgo: "Medio",
    alerta: "Sin alerta activa",
    monto: 6800000,
    ha: 410,
  },
  {
    id: 19,
    lat: 9.6333,
    lng: -84.0833,
    region: "San José",
    productor: "Elena Quesada",
    finca: "Finca Desamparados",
    subActividad: "Café",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 2900000,
    ha: 140,
  },
  {
    id: 20,
    lat: 9.9667,
    lng: -83.7167,
    region: "Cartago",
    productor: "Héctor Villalobos",
    finca: "Finca Turrialba",
    subActividad: "Caña",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 5500000,
    ha: 320,
  },
  {
    id: 21,
    lat: 10.4333,
    lng: -84.0167,
    region: "Heredia",
    productor: "Gloria Salas",
    finca: "Finca Sarapiquí",
    subActividad: "Piña",
    riesgo: "Medio",
    alerta: "Lluvia sobre normal",
    monto: 4400000,
    ha: 270,
  },
  {
    id: 22,
    lat: 10.2667,
    lng: -83.7833,
    region: "Limón",
    productor: "Alberto Fallas",
    finca: "Finca Valle La Estrella",
    subActividad: "Banano",
    riesgo: "Alto",
    alerta: "Inundación potencial",
    monto: 3800000,
    ha: 220,
  },
  {
    id: 23,
    lat: 9.7833,
    lng: -83.4,
    region: "Limón",
    productor: "Natalia Brenes",
    finca: "Finca Sixaola",
    subActividad: "Cacao",
    riesgo: "Alto",
    alerta: "Inundación potencial",
    monto: 2700000,
    ha: 160,
  },
  {
    id: 24,
    lat: 8.7333,
    lng: -83.4667,
    region: "Puntarenas",
    productor: "Rodrigo Calvo",
    finca: "Finca Golfito",
    subActividad: "Palma Aceite",
    riesgo: "Medio",
    alerta: "Lluvia sobre normal",
    monto: 6200000,
    ha: 390,
  },
  {
    id: 25,
    lat: 9.1667,
    lng: -83.7333,
    region: "Puntarenas",
    productor: "Sandra Mora",
    finca: "Finca Osa",
    subActividad: "Gan. Carne",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 8800000,
    ha: 560,
  },
  {
    id: 26,
    lat: 9.4833,
    lng: -84.1167,
    region: "Puntarenas",
    productor: "William Castro",
    finca: "Hacienda Parrita",
    subActividad: "Palma Aceite",
    riesgo: "Medio",
    alerta: "Viento fuerte costero",
    monto: 5900000,
    ha: 340,
  },
  {
    id: 27,
    lat: 9.8333,
    lng: -84.6667,
    region: "Puntarenas",
    productor: "Claudia Vega",
    finca: "Finca Esparza",
    subActividad: "Gan. Leche",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 7100000,
    ha: 430,
  },
  {
    id: 28,
    lat: 10.75,
    lng: -85.25,
    region: "Guanacaste",
    productor: "Jorge Jiménez",
    finca: "Finca Liberia",
    subActividad: "Gan. Carne",
    riesgo: "Alto",
    alerta: "Sequía severa",
    monto: 14200000,
    ha: 980,
  },
  {
    id: 29,
    lat: 10.9167,
    lng: -85.5833,
    region: "Guanacaste",
    productor: "Diana Rojas",
    finca: "Finca La Cruz",
    subActividad: "Gan. D.Prop.",
    riesgo: "Alto",
    alerta: "Sequía severa",
    monto: 11800000,
    ha: 820,
  },
  {
    id: 30,
    lat: 10.6833,
    lng: -85.0,
    region: "Guanacaste",
    productor: "Esteban Núñez",
    finca: "Hacienda Nicoya",
    subActividad: "Arroz",
    riesgo: "Alto",
    alerta: "Sequía moderada",
    monto: 8300000,
    ha: 510,
  },
  {
    id: 31,
    lat: 10.05,
    lng: -84.4667,
    region: "Alajuela",
    productor: "Gabriela Ulate",
    finca: "Finca Naranjo",
    subActividad: "Café",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 3200000,
    ha: 170,
  },
  {
    id: 32,
    lat: 10.1833,
    lng: -84.3333,
    region: "Alajuela",
    productor: "Cristian Solís",
    finca: "Finca Grecia",
    subActividad: "Caña",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 4100000,
    ha: 250,
  },
  {
    id: 33,
    lat: 10.3167,
    lng: -84.2167,
    region: "Alajuela",
    productor: "Mariela Herrera",
    finca: "Finca Zarcero",
    subActividad: "Papa",
    riesgo: "Medio",
    alerta: "Helada leve esperada",
    monto: 3600000,
    ha: 195,
  },
  {
    id: 34,
    lat: 9.9833,
    lng: -83.9167,
    region: "Cartago",
    productor: "Ricardo Badilla",
    finca: "Finca Paraíso",
    subActividad: "Café",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 2800000,
    ha: 130,
  },
  {
    id: 35,
    lat: 9.8167,
    lng: -83.6833,
    region: "Cartago",
    productor: "Xiomara León",
    finca: "Finca Orosí",
    subActividad: "Caña",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 3900000,
    ha: 230,
  },
  {
    id: 36,
    lat: 10.1,
    lng: -84.15,
    region: "Heredia",
    productor: "Sebastián Quirós",
    finca: "Finca Barva",
    subActividad: "Café",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 2500000,
    ha: 120,
  },
  {
    id: 37,
    lat: 10.2333,
    lng: -84.0,
    region: "Heredia",
    productor: "Pamela Solano",
    finca: "Finca San Isidro",
    subActividad: "Piña",
    riesgo: "Medio",
    alerta: "Lluvia sobre normal",
    monto: 4700000,
    ha: 290,
  },
  {
    id: 38,
    lat: 9.35,
    lng: -83.6833,
    region: "Limón",
    productor: "Oscar Benavides",
    finca: "Finca Talamanca",
    subActividad: "Cacao",
    riesgo: "Medio",
    alerta: "Lluvia sobre normal",
    monto: 3100000,
    ha: 175,
  },
  {
    id: 39,
    lat: 10.0,
    lng: -83.2,
    region: "Limón",
    productor: "Viviana Alpízar",
    finca: "Finca Matina",
    subActividad: "Banano",
    riesgo: "Alto",
    alerta: "Inundación potencial",
    monto: 2900000,
    ha: 165,
  },
  {
    id: 40,
    lat: 10.35,
    lng: -83.6833,
    region: "Limón",
    productor: "Byron Chaves",
    finca: "Finca Guápiles",
    subActividad: "Piña",
    riesgo: "Medio",
    alerta: "Lluvia sobre normal",
    monto: 4200000,
    ha: 255,
  },
  {
    id: 41,
    lat: 10.5667,
    lng: -84.3333,
    region: "Alajuela",
    productor: "Tatiana Mora",
    finca: "Finca Ciudad Quesada",
    subActividad: "Gan. Leche",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 8100000,
    ha: 490,
  },
  {
    id: 42,
    lat: 10.7167,
    lng: -84.5,
    region: "Alajuela",
    productor: "Gerardo Valverde",
    finca: "Hacienda Los Chiles",
    subActividad: "Arroz",
    riesgo: "Medio",
    alerta: "Lluvia sobre normal",
    monto: 6300000,
    ha: 380,
  },
  {
    id: 43,
    lat: 10.65,
    lng: -84.1667,
    region: "Heredia",
    productor: "Lorena Picado",
    finca: "Finca Sarapiquí Norte",
    subActividad: "Piña",
    riesgo: "Medio",
    alerta: "Lluvia sobre normal",
    monto: 5100000,
    ha: 310,
  },
  {
    id: 44,
    lat: 9.5833,
    lng: -84.35,
    region: "Puntarenas",
    productor: "Manuel Araya",
    finca: "Finca Quepos",
    subActividad: "Palma Aceite",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 5800000,
    ha: 360,
  },
  {
    id: 45,
    lat: 9.0333,
    lng: -83.6667,
    region: "Puntarenas",
    productor: "Adriana Fernández",
    finca: "Finca Palmar",
    subActividad: "Palma Aceite",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 6400000,
    ha: 400,
  },
  {
    id: 46,
    lat: 10.8333,
    lng: -85.3667,
    region: "Guanacaste",
    productor: "Ernesto Ugalde",
    finca: "Hacienda Bagaces",
    subActividad: "Gan. Carne",
    riesgo: "Alto",
    alerta: "Sequía severa",
    monto: 13500000,
    ha: 950,
  },
  {
    id: 47,
    lat: 10.2167,
    lng: -85.4667,
    region: "Guanacaste",
    productor: "Karla Montero",
    finca: "Finca Nandayure",
    subActividad: "Gan. D.Prop.",
    riesgo: "Medio",
    alerta: "Sequía moderada",
    monto: 7600000,
    ha: 460,
  },
  {
    id: 48,
    lat: 9.95,
    lng: -85.1167,
    region: "Puntarenas",
    productor: "Felipe Obando",
    finca: "Finca Paquera",
    subActividad: "Gan. Leche",
    riesgo: "Medio",
    alerta: "Viento fuerte costero",
    monto: 6100000,
    ha: 370,
  },
  {
    id: 49,
    lat: 10.0833,
    lng: -85.4333,
    region: "Puntarenas",
    productor: "Mónica Acuña",
    finca: "Finca Lepanto",
    subActividad: "Arroz",
    riesgo: "Medio",
    alerta: "Viento fuerte costero",
    monto: 5400000,
    ha: 330,
  },
  {
    id: 50,
    lat: 9.7167,
    lng: -84.9833,
    region: "Puntarenas",
    productor: "Álvaro Céspedes",
    finca: "Hacienda Tárcoles",
    subActividad: "Gan. Carne",
    riesgo: "Bajo",
    alerta: "Sin alerta activa",
    monto: 9200000,
    ha: 570,
  },
];

// ─────────────────────────────────────────────────────────────
// CHART REGISTRY
// ─────────────────────────────────────────────────────────────
const CHART_REGISTRY = {
  resumen: [
    { id: "kpi_resumen", label: "KPIs Principales" },
    { id: "mix_riesgo", label: "Mix de Riesgo" },
    { id: "gauge_co2", label: "Índice CO₂" },
    { id: "pie_actividad", label: "Actividad" },
    { id: "temporal", label: "Evolución Temporal" },
  ],
  cartera: [
    { id: "treemap", label: "Treemap de Actividades" },
    { id: "stacked_dpto", label: "Actividad por Departamento" },
  ],
  cultivos: [
    { id: "ha_cultivos", label: "Ha por Cultivo" },
    { id: "genetica", label: "Tipo de Semilla" },
    { id: "rendimiento", label: "Rendimiento Potencial" },
    { id: "fitosanidad", label: "Riesgo Fitosanitario" },
    { id: "fenologia", label: "Fenología" },
  ],
  productores: [
    { id: "kpi_prod", label: "KPI Productores" },
    { id: "tecnificacion", label: "Tecnificación" },
    { id: "tenencia", label: "Tenencia de Tierra" },
    { id: "mip", label: "MIP" },
    { id: "area_perc", label: "Área por Percentil" },
  ],
  ganaderia: [
    { id: "razas", label: "Razas" },
    { id: "proposito", label: "Propósito del Hato" },
    { id: "infra", label: "Infraestructura" },
    { id: "composicion", label: "Composición del Hato" },
    { id: "pastos_mix", label: "Mix de Pastos" },
    { id: "semilla_pasto", label: "Semilla de Pasto" },
    { id: "riego_pasto", label: "Riego en Pastos" },
  ],
  riesgos: [
    { id: "clima_risk", label: "Riesgo Climático" },
    { id: "suelo_risk", label: "Riesgo de Suelo" },
    { id: "manejo_risk", label: "Riesgo de Manejo" },
    { id: "alertas", label: "Alertas por Región" },
    { id: "tipo_suelo_reg", label: "Tipo de Suelo por Región" },
    { id: "vocacion_reg", label: "Vocación de Suelo" },
  ],
  huella: [
    { id: "defo_kpi", label: "KPIs Forestales" },
    { id: "gauge_defo", label: "Gauge Forestal" },
    { id: "causa_defo", label: "Causa de Deforestación" },
    { id: "co2_kpi", label: "KPIs Carbono" },
    { id: "co2_prod", label: "Mix CO₂" },
    { id: "agua_kpi", label: "KPIs Agua" },
    { id: "origen_agua", label: "Origen del Agua" },
  ],
};

const TAB_LABELS = {
  resumen: "Resumen",
  cartera: "Cartera",
  productores: "Productores",
  cultivos: "Cultivos",
  ganaderia: "Ganadería",
  riesgos: "Riesgos y Suelo",
  huella: "Huella Ambiental",
  territorios: "Territorios",
};

// ─────────────────────────────────────────────────────────────
// BASE COMPONENTS
// ─────────────────────────────────────────────────────────────

const KPICard = ({
  label,
  value,
  unit,
  sub,
  trend,
  color = C.g500,
  bg = C.g50,
  accent,
}) => (
  <div
    style={{
      background: C.surface,
      border: `1px solid ${C.border}`,
      borderRadius: 12,
      padding: "14px 16px",
      position: "relative",
      overflow: "hidden",
      boxShadow: "0 1px 4px rgba(15,31,20,0.04)",
    }}
  >
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        background: `linear-gradient(90deg,${color},${color}44)`,
        borderRadius: "12px 12px 0 0",
      }}
    />
    <div style={{ marginTop: 4 }}>
      <p
        style={{
          color: C.txl,
          fontSize: 9,
          fontFamily: F,
          fontWeight: 500,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          margin: "0 0 4px",
        }}
      >
        {label}
      </p>
      <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
        <span
          style={{
            color: C.tx,
            fontSize: 22,
            fontWeight: 700,
            lineHeight: 1.1,
            fontFamily: F,
          }}
        >
          {value}
        </span>
        {unit && (
          <span
            style={{
              color: C.txl,
              fontSize: 11,
              fontFamily: F,
              fontWeight: 300,
            }}
          >
            {unit}
          </span>
        )}
      </div>
      {sub && (
        <p
          style={{
            color: C.txl,
            fontSize: 10,
            margin: "3px 0 0",
            fontFamily: F,
            fontWeight: 300,
          }}
        >
          {sub}
        </p>
      )}
    </div>
    {trend !== undefined && (
      <div
        style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}
      >
        <span
          style={{
            color: trend >= 0 ? C.g500 : C.r600,
            fontSize: 10,
            fontWeight: 600,
            fontFamily: F,
          }}
        >
          {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}%
        </span>
        <span
          style={{ color: C.txl, fontSize: 9, fontFamily: F, fontWeight: 300 }}
        >
          vs mes ant.
        </span>
      </div>
    )}
  </div>
);

const Panel = ({ title, subtitle, children, style }) => (
  <div
    style={{
      background: C.surface,
      border: `1px solid ${C.border}`,
      borderRadius: 12,
      padding: "14px 16px",
      boxShadow: "0 1px 4px rgba(15,31,20,0.04)",
      height: "100%",
      boxSizing: "border-box",
      ...style,
    }}
  >
    {title && (
      <div style={{ marginBottom: 12 }}>
        <p
          style={{
            color: C.txm,
            fontSize: 10,
            fontFamily: F,
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            margin: 0,
          }}
        >
          {title}
        </p>
        {subtitle && (
          <p
            style={{
              color: C.txl,
              fontSize: 9.5,
              fontFamily: F,
              fontWeight: 300,
              margin: "2px 0 0",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    )}
    {children}
  </div>
);

const PanelWithToggle = ({ title, subtitle, mode, onToggle, children }) => (
  <div
    style={{
      background: C.surface,
      border: `1px solid ${C.border}`,
      borderRadius: 12,
      padding: "14px 16px",
      boxShadow: "0 1px 4px rgba(15,31,20,0.04)",
      height: "100%",
      boxSizing: "border-box",
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
      }}
    >
      <div>
        <p
          style={{
            color: C.txm,
            fontSize: 10,
            fontFamily: F,
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            margin: 0,
          }}
        >
          {title}
        </p>
        {subtitle && (
          <p
            style={{
              color: C.txl,
              fontSize: 9.5,
              fontFamily: F,
              fontWeight: 300,
              margin: "2px 0 0",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          background: C.surfaceAlt,
          border: `1px solid ${C.border}`,
          borderRadius: 8,
          padding: 3,
          gap: 2,
        }}
      >
        {["consultas", "monto"].map((m) => (
          <button
            key={m}
            onClick={() => onToggle(m)}
            style={{
              background: mode === m ? C.accent : "transparent",
              color: mode === m ? "white" : C.txl,
              border: "none",
              borderRadius: 6,
              padding: "3px 10px",
              cursor: "pointer",
              fontSize: 9,
              fontFamily: F,
              fontWeight: 600,
              transition: "all 0.15s",
            }}
          >
            {m === "consultas" ? "Consultas" : "Monto"}
          </button>
        ))}
      </div>
    </div>
    {children}
  </div>
);

const SectionBlock = ({ title, subtitle, children }) => (
  <div
    style={{
      background: C.surfaceAlt,
      border: `1px solid ${C.border}`,
      borderRadius: 14,
      padding: "14px 16px",
      marginBottom: 0,
    }}
  >
    {title && (
      <div
        style={{
          marginBottom: 14,
          paddingBottom: 10,
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <p
          style={{
            color: C.txm,
            fontSize: 11,
            fontFamily: F,
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            margin: 0,
          }}
        >
          {title}
        </p>
        {subtitle && (
          <p
            style={{
              color: C.txl,
              fontSize: 9.5,
              fontFamily: F,
              fontWeight: 300,
              margin: "2px 0 0",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    )}
    {children}
  </div>
);

const LegendRow = ({ data }) => (
  <div
    style={{
      display: "flex",
      gap: 10,
      flexWrap: "wrap",
      justifyContent: "center",
      marginTop: 8,
    }}
  >
    {data.map((d, i) => (
      <div key={i} style={{ display: "flex", alignItems: "center", gap: 5 }}>
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: 2,
            background: d.fill,
            flexShrink: 0,
          }}
        />
        <span
          style={{ fontSize: 9, color: C.txm, fontFamily: F, fontWeight: 500 }}
        >
          {d.name}
        </span>
        <span
          style={{ fontSize: 9, color: d.fill, fontFamily: F, fontWeight: 600 }}
        >
          ({(d.value || d.ha || d.count || 0).toLocaleString()})
        </span>
      </div>
    ))}
  </div>
);

// Toggle Switch puro
const Switch = ({ on, onChange }) => (
  <div
    onClick={() => onChange(!on)}
    style={{
      width: 38,
      height: 22,
      borderRadius: 11,
      background: on ? C.g500 : C.border,
      position: "relative",
      cursor: "pointer",
      transition: "background 0.2s",
      flexShrink: 0,
    }}
  >
    <div
      style={{
        width: 16,
        height: 16,
        borderRadius: 8,
        background: C.surface,
        position: "absolute",
        top: 3,
        left: on ? 19 : 3,
        transition: "left 0.2s",
        boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
      }}
    />
  </div>
);

// Gauge CO2
const GaugeCO2 = ({ score }) => {
  const pct = (score + 100) / 200;
  const r = 44,
    cx = 70,
    cy = 55;
  const toXY = (deg, rad) => [
    cx + rad * Math.cos((deg * Math.PI) / 180),
    cy + rad * Math.sin((deg * Math.PI) / 180),
  ];
  const arcPath = (s, e, r2) => {
    const [x1, y1] = toXY(s, r2),
      [x2, y2] = toXY(e, r2);
    return `M${x1} ${y1} A${r2} ${r2} 0 ${
      Math.abs(e - s) > 180 ? 1 : 0
    } 1 ${x2} ${y2}`;
  };
  const [nx, ny] = toXY(-90 + pct * 180, 30);
  return (
    <div style={{ textAlign: "center", width: "100%" }}>
      <svg
        viewBox="0 0 140 70"
        style={{
          width: "100%",
          maxWidth: 180,
          display: "block",
          margin: "0 auto",
        }}
      >
        <path
          d={arcPath(-180, 0, r)}
          fill="none"
          stroke={C.txll}
          strokeWidth={10}
          strokeLinecap="butt"
          opacity={0.9}
        />
        <path
          d={arcPath(-180, -180 + pct * 180, r)}
          fill="none"
          stroke={C.g500}
          strokeWidth={10}
          strokeLinecap="butt"
          opacity={0.9}
        />
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke={C.tx}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={4} fill={C.tx} />
      </svg>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          paddingInline: 8,
          marginTop: 4,
        }}
      >
        <span
          style={{
            fontSize: 8.5,
            color: C.txl,
            fontFamily: F,
            fontWeight: 500,
          }}
        >
          Emisión
        </span>
        <span
          style={{
            fontSize: 8.5,
            color: C.g600,
            fontFamily: F,
            fontWeight: 500,
          }}
        >
          Captura
        </span>
      </div>
    </div>
  );
};

// Gauge lineal
const GaugeBalance = ({ value, max = 100, label }) => {
  const pct = Math.min(value / max, 1),
    r = 52,
    cx = 80,
    cy = 68;
  const toXY = (deg, rad) => [
    cx + rad * Math.cos((deg * Math.PI) / 180),
    cy + rad * Math.sin((deg * Math.PI) / 180),
  ];
  const arcP = (s, e, r2) => {
    const [x1, y1] = toXY(s, r2),
      [x2, y2] = toXY(e, r2);
    return `M${x1} ${y1} A${r2} ${r2} 0 ${
      Math.abs(e - s) > 180 ? 1 : 0
    } 1 ${x2} ${y2}`;
  };
  const color = pct < 0.33 ? C.r600 : pct < 0.66 ? C.a500 : C.g500;
  const [nx, ny] = toXY(-90 + pct * 180, 36);
  return (
    <div style={{ textAlign: "center" }}>
      <svg width={160} height={88} viewBox="0 0 160 88">
        <path
          d={arcP(-180, 0, r)}
          fill="none"
          stroke={C.border}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <path
          d={arcP(-180, -180 + pct * 180, r)}
          fill="none"
          stroke={color}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke={C.tx}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={4} fill={C.tx} />
        <text
          x={cx}
          y={cy + 16}
          textAnchor="middle"
          fill={color}
          fontSize={15}
          fontWeight="700"
          fontFamily={F}
        >
          {value}%
        </text>
      </svg>
      <p
        style={{
          color: C.txl,
          fontSize: 9.5,
          fontFamily: F,
          fontWeight: 300,
          marginTop: "-4px",
        }}
      >
        {label}
      </p>
    </div>
  );
};

// Donut
const DonutChart = ({ data, size = 130 }) => {
  const total = data.reduce((s, d) => s + (d.value || 0), 0);
  return (
    <div>
      <ResponsiveContainer width="100%" height={size}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={size * 0.27}
            outerRadius={size * 0.42}
            dataKey="value"
            strokeWidth={0}
          >
            {data.map((d, i) => (
              <Cell key={i} fill={d.fill} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={TT_STYLE}
            formatter={(v, n) => [
              `${v.toLocaleString()} (${Math.round((v / total) * 100)}%)`,
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
      <p
        style={{
          color: C.txl,
          fontSize: 9,
          fontFamily: F,
          textAlign: "center",
          marginTop: 2,
          fontWeight: 300,
        }}
      >
        Total:{" "}
        <strong style={{ color: C.txm, fontWeight: 600 }}>
          {total.toLocaleString()}
        </strong>
      </p>
    </div>
  );
};

const TreemapContent = ({
  x,
  y,
  width,
  height,
  name,
  value,
  fill,
  modoCartera,
}) => {
  if (width < 28 || height < 18) return null;
  return (
    <g>
      <rect
        x={x + 1}
        y={y + 1}
        width={width - 2}
        height={height - 2}
        rx={4}
        fill={fill}
        fillOpacity={1}
      />
      {width > 52 && (
        <text
          x={x + width / 2}
          y={y + height / 2 - (height > 36 ? 8 : 0)}
          textAnchor="middle"
          fill="#ffffff"
          fontSize={9}
          fontFamily="Arial, sans-serif"
          fontWeight={400}
          textRendering="geometricPrecision"
        >
          {name}
        </text>
      )}
      {width > 52 && height > 34 && (
        <text
          x={x + width / 2}
          y={y + height / 2 + 10}
          textAnchor="middle"
          fill="#ffffff"
          fillOpacity={0.75}
          fontSize={9}
          fontFamily="Arial, sans-serif"
          fontWeight={400}
          textRendering="geometricPrecision"
        >
          {value?.toLocaleString()}
        </text>
      )}
    </g>
  );
};
// ─────────────────────────────────────────────────────────────
// MODAL DE CONFIGURACIÓN
// ─────────────────────────────────────────────────────────────
const ConfigModal = ({ visible, onClose, config, onChange }) => {
  const [activeSection, setActiveSection] = useState("resumen");
  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(15,31,20,0.45)",
        backdropFilter: "blur(6px)",
      }}
    >
      <div
        style={{
          background: C.surface,
          borderRadius: 16,
          width: 560,
          maxHeight: "86vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 24px 80px rgba(0,0,0,0.25)",
          border: `1px solid ${C.border}`,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 22px",
            borderBottom: `1px solid ${C.border}`,
            background: C.surfaceAlt,
          }}
        >
          <div>
            <p
              style={{
                color: C.tx,
                fontSize: 15,
                fontWeight: 700,
                fontFamily: F,
                margin: 0,
              }}
            >
              Configurar Tablero
            </p>
            <p
              style={{
                color: C.txl,
                fontSize: 10,
                fontFamily: F,
                fontWeight: 300,
                margin: "2px 0 0",
              }}
            >
              Activa o desactiva visualizaciones por sección
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: `1px solid ${C.border}`,
              borderRadius: 8,
              width: 32,
              height: 32,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: C.txl,
              fontSize: 16,
              fontWeight: 300,
            }}
          >
            ✕
          </button>
        </div>

        {/* Section tabs */}
        <div
          style={{
            display: "flex",
            gap: 0,
            overflowX: "auto",
            borderBottom: `1px solid ${C.border}`,
            background: C.surfaceAlt,
          }}
        >
          {Object.entries(TAB_LABELS).map(([id, label]) => {
            const active = activeSection === id;
            const anyOff = (CHART_REGISTRY[id] || []).some(
              (c) => config[c.id] === false
            );
            return (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                style={{
                  padding: "9px 14px",
                  border: "none",
                  cursor: "pointer",
                  background: "transparent",
                  borderBottom: active
                    ? `2px solid ${C.accent}`
                    : "2px solid transparent",
                  color: active ? C.accent : C.txl,
                  fontSize: 10,
                  fontFamily: F,
                  fontWeight: active ? 600 : 400,
                  whiteSpace: "nowrap",
                  transition: "all 0.15s",
                  position: "relative",
                  flexShrink: 0,
                }}
              >
                {label}
                {anyOff && (
                  <span
                    style={{
                      position: "absolute",
                      top: 5,
                      right: 4,
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      background: C.a500,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Chart list */}
        <div style={{ overflowY: "auto", padding: "16px 22px", flex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <p
              style={{
                color: C.txm,
                fontSize: 9.5,
                fontWeight: 600,
                fontFamily: F,
                margin: 0,
                textTransform: "uppercase",
                letterSpacing: "0.07em",
              }}
            >
              {TAB_LABELS[activeSection]}
            </p>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() =>
                  (CHART_REGISTRY[activeSection] || []).forEach((c) =>
                    onChange(c.id, true)
                  )
                }
                style={{
                  fontSize: 9,
                  color: C.g600,
                  fontFamily: F,
                  background: C.g50,
                  border: `1px solid ${C.g200}`,
                  borderRadius: 6,
                  padding: "3px 10px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Activar todos
              </button>
              <button
                onClick={() =>
                  (CHART_REGISTRY[activeSection] || []).forEach((c) =>
                    onChange(c.id, false)
                  )
                }
                style={{
                  fontSize: 9,
                  color: C.r600,
                  fontFamily: F,
                  background: C.r100,
                  border: `1px solid ${C.r200}`,
                  borderRadius: 6,
                  padding: "3px 10px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Ocultar todos
              </button>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {(CHART_REGISTRY[activeSection] || []).map((chart) => {
              const isOn = config[chart.id] !== false;
              return (
                <div
                  key={chart.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "11px 14px",
                    background: isOn ? C.g50 : C.surfaceAlt,
                    border: `1px solid ${isOn ? C.g200 : C.border}`,
                    borderRadius: 10,
                    transition: "all 0.15s",
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      color: isOn ? C.tx : C.txl,
                      fontFamily: F,
                      fontWeight: isOn ? 500 : 300,
                    }}
                  >
                    {chart.label}
                  </span>
                  <Switch on={isOn} onChange={(v) => onChange(chart.id, v)} />
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            padding: "14px 22px",
            borderTop: `1px solid ${C.border}`,
            background: C.surfaceAlt,
          }}
        >
          <button
            onClick={onClose}
            style={{
              width: "100%",
              background: C.g600,
              color: "white",
              border: "none",
              borderRadius: 10,
              padding: "11px",
              fontFamily: F,
              fontWeight: 600,
              fontSize: 12,
              cursor: "pointer",
              letterSpacing: "0.03em",
            }}
          >
            Aplicar y cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// TAB: RESUMEN
// ─────────────────────────────────────────────────────────────
const TabResumen = ({ cfg, modoGlobal, setModoGlobal }) => {
  const [modoRiesgo, setModoRiesgo] = useState("consultas");
  const [modoActividad, setModoActividad] = useState("consultas");
  const [modoComposicion, setModoComposicion] = useState("monto");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {cfg.kpi_resumen !== false && (
        <div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 10,
            }}
          >
            {modoGlobal === "consultas" ? (
              <>
                <KPICard
                  label="Consultas Totales"
                  value={totalConsultas.toLocaleString()}
                  sub={`${totalAprobadas.toLocaleString()} aprobadas`}
                  trend={8.2}
                  color={C.g500}
                />
                <KPICard
                  label="Tasa de Aprobación"
                  value={`${Math.round(
                    (totalAprobadas / totalConsultas) * 100
                  )}%`}
                  sub="Del total de consultas"
                  trend={4.1}
                  color={C.g500}
                />
                <KPICard
                  label="Ha Analizadas"
                  value={haAnalizadas.toLocaleString()}
                  unit="ha"
                  sub={`${haAprobadas.toLocaleString()} ha aprobadas`}
                  trend={12.4}
                  color={C.b600}
                  bg={C.b100}
                />
                <KPICard
                  label="Ha Aprobadas"
                  value={haAprobadas.toLocaleString()}
                  unit="ha"
                  sub={`${Math.round(
                    (haAprobadas / haAnalizadas) * 100
                  )}% del total`}
                  trend={9.8}
                  color={C.b600}
                  bg={C.b100}
                />
              </>
            ) : (
              <>
                <KPICard
                  label="Monto Total Colocado"
                  value="$44,016M"
                  sub="Total aprobado 2024"
                  trend={11.2}
                  color={C.g500}
                />
                <KPICard
                  label="Monto Promedio"
                  value="$8.9M"
                  sub="Por consulta aprobada"
                  trend={2.8}
                  color={C.g500}
                />
                <KPICard
                  label="Monto en Ganadería"
                  value="$23,769M"
                  sub="54% del total"
                  trend={6.1}
                  color={C.a600}
                  bg={C.a100}
                />
                <KPICard
                  label="Monto en Cultivos"
                  value="$20,247M"
                  sub="46% del total"
                  trend={15.3}
                  color={C.b600}
                  bg={C.b100}
                />
              </>
            )}
          </div>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr 1fr",
          gap: 12,
        }}
      >
        {cfg.mix_riesgo !== false && (
          <PanelWithToggle
            title="Mix de Riesgo General"
            subtitle={`Total: ${mixRiesgoData[modoRiesgo]
              .reduce((s, d) => s + d.value, 0)
              .toLocaleString()} ${
              modoRiesgo === "consultas" ? "consultas" : "$"
            }`}
            mode={modoRiesgo}
            onToggle={setModoRiesgo}
          >
            <DonutChart data={mixRiesgoData[modoRiesgo]} size={130} />
            <LegendRow data={mixRiesgoData[modoRiesgo]} />
          </PanelWithToggle>
        )}
        {cfg.pie_actividad !== false && (
          <PanelWithToggle
            title="Consultas por Actividad"
            subtitle={`Total: ${actividadData[modoActividad]
              .reduce((s, d) => s + d.value, 0)
              .toLocaleString()} ${
              modoActividad === "consultas" ? "consultas" : "$"
            }`}
            mode={modoActividad}
            onToggle={setModoActividad}
          >
            <DonutChart data={actividadData[modoActividad]} size={130} />
            <LegendRow data={actividadData[modoActividad]} />
          </PanelWithToggle>
        )}
        {cfg.gauge_co2 !== false && (
          <Panel title="Índice CO₂" subtitle="Emisiones vs Capturas">
            <GaugeCO2 score={co2Score} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-around",
                marginTop: 8,
              }}
            >
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    color: C.r600,
                    fontSize: 13,
                    fontWeight: 700,
                    fontFamily: F,
                    margin: 0,
                  }}
                >
                  {co2Emision.toLocaleString()}
                </p>
                <p
                  style={{
                    color: C.txl,
                    fontSize: 9,
                    fontFamily: F,
                    fontWeight: 300,
                    margin: 0,
                  }}
                >
                  t CO₂e emitidas
                </p>
              </div>
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    color: C.g600,
                    fontSize: 13,
                    fontWeight: 700,
                    fontFamily: F,
                    margin: 0,
                  }}
                >
                  {co2Captura.toLocaleString()}
                </p>
                <p
                  style={{
                    color: C.txl,
                    fontSize: 9,
                    fontFamily: F,
                    fontWeight: 300,
                    margin: 0,
                  }}
                >
                  t CO₂e capturadas
                </p>
              </div>
            </div>
          </Panel>
        )}
        <Panel
          title="Balance Forestal"
          subtitle="Reforestación vs. Deforestación"
        >
          <GaugeBalance
            value={Math.round((1850 / 2530) * 100)}
            label="Reforestado vs. Deforestado (meta ≥ 100%)"
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-around",
              marginTop: 8,
            }}
          >
            <div style={{ textAlign: "center" }}>
              <p
                style={{
                  color: C.r600,
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: F,
                  margin: 0,
                }}
              >
                2,530
              </p>
              <p
                style={{
                  color: C.txl,
                  fontSize: 9,
                  fontFamily: F,
                  fontWeight: 300,
                  margin: 0,
                }}
              >
                ha deforestadas
              </p>
            </div>
            <div style={{ textAlign: "center" }}>
              <p
                style={{
                  color: C.g600,
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: F,
                  margin: 0,
                }}
              >
                1,850
              </p>
              <p
                style={{
                  color: C.txl,
                  fontSize: 9,
                  fontFamily: F,
                  fontWeight: 300,
                  margin: 0,
                }}
              >
                ha reforestadas
              </p>
            </div>
          </div>
        </Panel>
      </div>

      {cfg.mix_riesgo !== false && (
        <PanelWithToggle
          title="Composición de la Cartera"
          subtitle={
            modoComposicion === "consultas"
              ? "Hectáreas por actividad y nivel de riesgo"
              : "Monto colocado por actividad y nivel de riesgo"
          }
          mode={modoComposicion}
          onToggle={setModoComposicion}
          labels={["Ha", "Monto"]}
        >
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={haCultivosData.map((d) => {
                const fito = fitosanidadData.find(
                  (f) => f.cultivo === d.cultivo
                );
                const base =
                  modoComposicion === "consultas" ? d.ha : d.ha * 1200;
                return {
                  cultivo: d.cultivo,
                  bajo: Math.round((base * (fito?.bajo || 30)) / 100),
                  medio: Math.round((base * (fito?.medio || 40)) / 100),
                  alto: Math.round((base * (fito?.alto || 30)) / 100),
                };
              })}
              barCategoryGap="22%"
            >
              <XAxis
                dataKey="cultivo"
                tick={{ fill: C.txl, fontSize: 9.5, fontFamily: F }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) =>
                  modoComposicion === "consultas"
                    ? `${(v / 1000).toFixed(0)}k`
                    : `$${(v / 1000000).toFixed(1)}M`
                }
              />
              <Tooltip
                contentStyle={TT_STYLE}
                formatter={(v) => [
                  modoComposicion === "consultas"
                    ? `${v.toLocaleString()} ha`
                    : `$${(v / 1000000).toFixed(2)}M`,
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: 9.5, fontFamily: F, color: C.txm }}
                iconSize={8}
              />
              <Bar
                dataKey="bajo"
                stackId="a"
                fill={C.g500}
                name="Riesgo Bajo"
              />
              <Bar
                dataKey="medio"
                stackId="a"
                fill={C.a400}
                name="Riesgo Medio"
              />
              <Bar
                dataKey="alto"
                stackId="a"
                fill={C.r500}
                name="Riesgo Alto"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </PanelWithToggle>
      )}

      {cfg.temporal !== false && (
        <Panel
          title="Evolución Mensual de Consultas"
          subtitle="Totales vs aprobadas por mes"
        >
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={temporalData}>
              <defs>
                <linearGradient id="gT" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.g400} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={C.g400} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.b500} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={C.b500} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={C.border}
                vertical={false}
              />
              <XAxis
                dataKey="mes"
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={TT_STYLE} />
              <Legend
                wrapperStyle={{ fontSize: 9.5, fontFamily: F, color: C.txm }}
              />
              <Area
                type="monotone"
                dataKey="consultas"
                stroke={C.g400}
                fill="url(#gT)"
                strokeWidth={2}
                name="Total"
              />
              <Area
                type="monotone"
                dataKey="aprobadas"
                stroke={C.b500}
                fill="url(#gA)"
                strokeWidth={2}
                name="Aprobadas"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// TAB: CARTERA
// ─────────────────────────────────────────────────────────────
const TabCartera = ({ cfg }) => {
  const [modoCartera, setModoCartera] = useState("consultas");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {cfg.treemap !== false && (
        <PanelWithToggle
          title="Actividades — Distribución de Cartera"
          subtitle={`Total: ${
            modoCartera === "consultas"
              ? haCultivosData.reduce((s, d) => s + d.ha, 0).toLocaleString() +
                " ha"
              : "$44,016M colocados"
          }`}
          mode={modoCartera}
          onToggle={setModoCartera}
          labels={["Consultas", "Monto"]}
        >
          <ResponsiveContainer width="100%" height={220}>
            <Treemap
              data={actividadTreemap.map((d) => ({
                ...d,
                value: modoCartera === "consultas" ? d.size : d.ha,
                displayValue: modoCartera === "consultas" ? d.size : d.ha,
              }))}
              dataKey="value"
              aspectRatio={16 / 5}
              stroke={C.surface}
              strokeWidth={2}
              content={(props) => (
                <TreemapContent {...props} modoCartera={modoCartera} />
              )}
            >
              <Tooltip
                contentStyle={TT_STYLE}
                formatter={(v, n, p) => [
                  modoCartera === "consultas"
                    ? `${p.payload.name}: ${v.toLocaleString()} ha`
                    : `${p.payload.name}: ${v.toLocaleString()} ha`,
                ]}
              />
            </Treemap>
          </ResponsiveContainer>
          <LegendRow
            data={actividadTreemap.map((d) => ({
              ...d,
              value: modoCartera === "consultas" ? d.size : d.ha,
            }))}
          />
        </PanelWithToggle>
      )}
      {cfg.stacked_dpto !== false && (
        <PanelWithToggle
          title="Actividad por Departamento"
          subtitle={
            modoCartera === "consultas"
              ? "Ganadería y Cultivos — consultas totales"
              : "Ganadería y Cultivos — monto colocado"
          }
          mode={modoCartera}
          onToggle={setModoCartera}
          labels={["Consultas", "Monto"]}
        >
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={actividadDpto.map((d) => ({
                ...d,
                ganado:
                  modoCartera === "consultas"
                    ? d.ganado
                    : Math.round(d.ganado * 7000),
                cultivos:
                  modoCartera === "consultas"
                    ? d.cultivos
                    : Math.round(d.cultivos * 5500),
              }))}
              layout="vertical"
              barCategoryGap="20%"
            >
              <XAxis
                type="number"
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) =>
                  modoCartera === "consultas" ? v : `$${(v / 1000).toFixed(0)}K`
                }
              />
              <YAxis
                dataKey="dpto"
                type="category"
                tick={{ fill: C.txm, fontSize: 10, fontFamily: F }}
                axisLine={false}
                tickLine={false}
                width={82}
              />
              <Tooltip
                contentStyle={TT_STYLE}
                formatter={(v) => [
                  modoCartera === "consultas"
                    ? `${v.toLocaleString()} consultas`
                    : `$${(v / 1000).toFixed(0)}K`,
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: 9.5, fontFamily: F, color: C.txm }}
                iconSize={9}
              />
              <Bar
                dataKey="ganado"
                stackId="a"
                fill={C.g500}
                name={`Ganadería (${
                  modoCartera === "consultas"
                    ? actividadDpto
                        .reduce((s, d) => s + d.ganado, 0)
                        .toLocaleString()
                    : "$" +
                      (
                        (actividadDpto.reduce((s, d) => s + d.ganado, 0) * 7) /
                        1000
                      ).toFixed(0) +
                      "M"
                })`}
              />
              <Bar
                dataKey="cultivos"
                stackId="a"
                fill={C.a400}
                name={`Cultivos (${
                  modoCartera === "consultas"
                    ? actividadDpto
                        .reduce((s, d) => s + d.cultivos, 0)
                        .toLocaleString()
                    : "$" +
                      (
                        (actividadDpto.reduce((s, d) => s + d.cultivos, 0) *
                          5.5) /
                        1000
                      ).toFixed(0) +
                      "M"
                })`}
                radius={[0, 5, 5, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </PanelWithToggle>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// TAB: CULTIVOS
// ─────────────────────────────────────────────────────────────
const TabCultivos = ({ cfg }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
    {cfg.ha_cultivos !== false && (
      <Panel
        title="Superficie Sembrada por Cultivo"
        subtitle={`Total: ${totalHaCultivos.toLocaleString()} ha`}
      >
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={haCultivosData} barCategoryGap="22%">
            <XAxis
              dataKey="cultivo"
              tick={{ fill: C.txl, fontSize: 9.5, fontFamily: F }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={TT_STYLE}
              formatter={(v) => [`${v.toLocaleString()} ha`]}
            />
            <Bar
              dataKey="ha"
              radius={[5, 5, 0, 0]}
              label={{
                position: "top",
                fontSize: 9,
                fill: C.txl,
                fontFamily: F,
                formatter: (v) => `${(v / 1000).toFixed(1)}k`,
              }}
            >
              {haCultivosData.map((d, i) => (
                <Cell key={i} fill={d.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <LegendRow data={haCultivosData.map((d) => ({ ...d, value: d.ha }))} />
      </Panel>
    )}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {cfg.genetica !== false && (
        <Panel
          title="Tipo de Semilla"
          subtitle={`Total: ${geneticaData
            .reduce((s, d) => s + d.value, 0)
            .toLocaleString()} unidades`}
        >
          <DonutChart data={geneticaData} size={130} />
          <LegendRow data={geneticaData} />
        </Panel>
      )}
      {cfg.rendimiento !== false && (
        <Panel
          title="Rendimiento Potencial de la semilla"
          subtitle="Distribución por nivel"
        >
          <ResponsiveContainer width="100%" height={165}>
            <BarChart data={rendimientoData} barCategoryGap="22%">
              <XAxis
                dataKey="cultivo"
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip contentStyle={TT_STYLE} formatter={(v) => [`${v}%`]} />
              <Legend
                wrapperStyle={{ fontSize: 9, fontFamily: F }}
                iconSize={8}
              />
              <Bar dataKey="bajo" stackId="a" fill={C.r500} name="Bajo" />
              <Bar dataKey="medio" stackId="a" fill={C.a400} name="Medio" />
              <Bar
                dataKey="alto"
                stackId="a"
                fill={C.g500}
                name="Alto"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      )}
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {cfg.fitosanidad !== false && (
        <Panel
          title="Riesgo de Plagas o Enfermedades"
          subtitle="Plagas y enfermedades — distribución %"
        >
          <ResponsiveContainer width="100%" height={185}>
            <BarChart data={fitosanidadData} barCategoryGap="22%">
              <XAxis
                dataKey="cultivo"
                tick={{ fill: C.txl, fontSize: 9.5, fontFamily: F }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip contentStyle={TT_STYLE} formatter={(v) => [`${v}%`]} />
              <Legend
                wrapperStyle={{ fontSize: 9, fontFamily: F }}
                iconSize={8}
              />
              <Bar dataKey="bajo" stackId="a" fill={C.g500} name="Bajo" />
              <Bar dataKey="medio" stackId="a" fill={C.a400} name="Medio" />
              <Bar
                dataKey="alto"
                stackId="a"
                fill={C.r500}
                name="Alto"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      )}
      {cfg.fenologia !== false && (
        <Panel
          title="Fenología — Duración del Ciclo"
          subtitle="P10 / Mediana (P50) / P90 — en días"
        >
          <ResponsiveContainer width="100%" height={185}>
            <BarChart data={fenologiaData} barCategoryGap="28%">
              <XAxis
                dataKey="cultivo"
                tick={{ fill: C.txl, fontSize: 9.5, fontFamily: F }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
                unit="d"
              />
              <Tooltip
                contentStyle={TT_STYLE}
                formatter={(v) => [`${v} días`]}
              />
              <Legend
                wrapperStyle={{ fontSize: 9, fontFamily: F }}
                iconSize={8}
              />
              <Bar
                dataKey="p10"
                fill={C.g200}
                name="P10 (precoces)"
                radius={[2, 2, 0, 0]}
              />
              <Bar
                dataKey="p50"
                fill={C.g500}
                name="Mediana"
                radius={[2, 2, 0, 0]}
              />
              <Bar
                dataKey="p90"
                fill={C.g700}
                name="P90 (tardías)"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      )}
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────
// TAB: PRODUCTORES
// ─────────────────────────────────────────────────────────────
const TabProductores = ({ cfg }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
    {cfg.kpi_prod !== false && (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 10,
        }}
      >
        <KPICard
          label="Total Productores en Cartera"
          value={totalProductores.toLocaleString()}
          sub="Fincas activas 2024"
          trend={6.1}
          color={C.g500}
        />
        <KPICard
          label="Tecnificados"
          value={(
            tecnificacionData[0].value + tecnificacionData[1].value
          ).toLocaleString()}
          sub={`${
            tecnificacionData[0].pct + tecnificacionData[1].pct
          }% del total`}
          color={C.g500}
        />
        <KPICard
          label="Aplican Medidas para el Control de Plagas o Enfermedades"
          value={mipData[0].value.toLocaleString()}
          sub={`${mipData[0].pct}% adopción`}
          trend={3.2}
          color={C.g500}
        />
        <KPICard
          label="Tierra Propia"
          value={tenenciaData[0].value.toLocaleString()}
          sub={`${tenenciaData[0].pct}% del total`}
          color={C.b600}
          bg={C.b100}
        />
      </div>
    )}
    <div
      style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}
    >
      {cfg.tecnificacion !== false && (
        <Panel
          title="Nivel de Tecnificación"
          subtitle={`Total: ${totalProductores.toLocaleString()} productores`}
        >
          <ResponsiveContainer width="100%" height={155}>
            <BarChart data={tecnificacionData} barCategoryGap="24%">
              <XAxis
                dataKey="nivel"
                tick={{ fill: C.txl, fontSize: 7.5, fontFamily: F }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={TT_STYLE}
                formatter={(v, n, p) => [
                  `${v} productores (${p.payload.pct}%)`,
                ]}
              />
              <Bar
                dataKey="value"
                radius={[5, 5, 0, 0]}
                label={{
                  position: "top",
                  fontSize: 9,
                  fill: C.txl,
                  fontFamily: F,
                }}
              >
                {tecnificacionData.map((d, i) => (
                  <Cell key={i} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <LegendRow data={tecnificacionData} />
        </Panel>
      )}
      {cfg.tenencia !== false && (
        <Panel
          title="Tenencia de la Tierra"
          subtitle={`Total: ${totalProductores.toLocaleString()} productores`}
        >
          <DonutChart data={tenenciaData} size={130} />
          <LegendRow data={tenenciaData} />
        </Panel>
      )}
      {cfg.mip !== false && (
        <Panel
          title="Manejo Integrado de Plagas"
          subtitle={`Total: ${totalProductores.toLocaleString()} productores`}
        >
          <DonutChart data={mipData} size={130} />
          <LegendRow data={mipData} />
        </Panel>
      )}
    </div>
    {cfg.area_perc !== false && (
      <Panel
        title="Área de Finca Promedio"
        subtitle="Distribución P10 – P95 en hectáreas"
      >
        <ResponsiveContainer width="100%" height={170}>
          <BarChart data={areaPercentilData} barCategoryGap="24%">
            <XAxis
              dataKey="p"
              tick={{ fill: C.txl, fontSize: 10, fontFamily: F }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
              axisLine={false}
              tickLine={false}
              unit=" ha"
            />
            <Tooltip contentStyle={TT_STYLE} formatter={(v) => [`${v} ha`]} />
            <Bar
              dataKey="ha"
              radius={[5, 5, 0, 0]}
              label={{
                position: "top",
                fontSize: 9,
                fill: C.txl,
                fontFamily: F,
                formatter: (v) => `${v}`,
              }}
            >
              {areaPercentilData.map((d, i) => (
                <Cell
                  key={i}
                  fill={[C.g200, "#86efac", C.g400, C.g500, C.g600, C.g700][i]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Panel>
    )}
  </div>
);

// ─────────────────────────────────────────────────────────────
// TAB: GANADERÍA
// ─────────────────────────────────────────────────────────────
const TabGanaderia = ({ cfg }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
    <div
      style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}
    >
      <KPICard
        label="Cabezas de Ganado"
        value={totalCabezas.toLocaleString()}
        sub="Total hato registrado"
        trend={6.1}
        color={C.g500}
      />
      <KPICard
        label="Ha en Pastos"
        value={totalHaPastos.toLocaleString()}
        unit="ha"
        sub="62% área agropecuaria"
        trend={2.8}
        color={C.g500}
      />
      <KPICard
        label="Con Rotación"
        value="67%"
        sub="Cumplen protocolo"
        trend={-4.2}
        color={C.a600}
        bg={C.a100}
      />
      <KPICard
        label="Riego en Pastos"
        value="44%"
        sub={`${((totalHaPastos * 0.44) / 1000).toFixed(1)}k ha irrigadas`}
        trend={3.1}
        color={C.b600}
        bg={C.b100}
      />
    </div>

    <SectionBlock
      title="Hato Ganadero"
      subtitle={`Total: ${totalCabezas.toLocaleString()} cabezas`}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 10,
        }}
      >
        {cfg.proposito !== false && (
          <Panel
            title="Propósito del Hato"
            subtitle={`${totalCabezas.toLocaleString()} cabezas`}
          >
            <DonutChart data={propositoData} size={115} />
            <LegendRow data={propositoData} />
          </Panel>
        )}
        {cfg.razas !== false && (
          <Panel title="Mix de Razas" subtitle="Distribución de cabezas">
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={razasData} layout="vertical">
                <XAxis
                  type="number"
                  tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  dataKey="raza"
                  type="category"
                  tick={{ fill: C.txm, fontSize: 9, fontFamily: F }}
                  axisLine={false}
                  tickLine={false}
                  width={66}
                />
                <Tooltip
                  contentStyle={TT_STYLE}
                  formatter={(v) => [`${v.toLocaleString()} cabezas`]}
                />
                <Bar
                  dataKey="count"
                  radius={[0, 4, 4, 0]}
                  label={{
                    position: "right",
                    fontSize: 8,
                    fill: C.txl,
                    fontFamily: F,
                    formatter: (v) => v.toLocaleString(),
                  }}
                >
                  {razasData.map((d, i) => (
                    <Cell key={i} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        )}
        {cfg.infra !== false && (
          <Panel title="Infraestructura" subtitle="Nivel por finca">
            <DonutChart data={infraData} size={115} />
            <LegendRow data={infraData} />
          </Panel>
        )}
        {cfg.composicion !== false && (
          <Panel title="Composición del Hato" subtitle="Por grupo etario">
            <ResponsiveContainer width="100%" height={115}>
              <BarChart data={composicionHatoData}>
                <XAxis
                  dataKey="grupo"
                  tick={{ fill: C.txl, fontSize: 8.5, fontFamily: F }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={TT_STYLE}
                  formatter={(v) => [`${v} cabezas`]}
                />
                <Legend
                  wrapperStyle={{ fontSize: 9, fontFamily: F }}
                  iconSize={8}
                />
                <Bar
                  dataKey="machos"
                  stackId="a"
                  fill={C.b500}
                  name={`Machos (${composicionHatoData.reduce(
                    (s, d) => s + d.machos,
                    0
                  )})`}
                />
                <Bar
                  dataKey="hembras"
                  stackId="a"
                  fill={C.g400}
                  name={`Hembras (${composicionHatoData.reduce(
                    (s, d) => s + d.hembras,
                    0
                  )})`}
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        )}
      </div>
    </SectionBlock>

    <SectionBlock
      title="Manejo de Pastos"
      subtitle={`Total: ${totalHaPastosTotal.toLocaleString()} ha`}
    >
      <div
        style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 10 }}
      >
        {cfg.pastos_mix !== false && (
          <Panel
            title="Mix de Pastos"
            subtitle={`Total: ${totalHaPastosTotal.toLocaleString()} ha`}
          >
            <ResponsiveContainer width="100%" height={145}>
              <BarChart data={pastosMixData} barCategoryGap="26%">
                <XAxis
                  dataKey="pasto"
                  tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={TT_STYLE}
                  formatter={(v) => [`${v.toLocaleString()} ha`]}
                />
                <Bar
                  dataKey="ha"
                  radius={[5, 5, 0, 0]}
                  label={{
                    position: "top",
                    fontSize: 8.5,
                    fill: C.txl,
                    fontFamily: F,
                    formatter: (v) => v.toLocaleString(),
                  }}
                >
                  {pastosMixData.map((d, i) => (
                    <Cell key={i} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <LegendRow
              data={pastosMixData.map((d) => ({ ...d, value: d.ha }))}
            />
          </Panel>
        )}
        {cfg.semilla_pasto !== false && (
          <Panel
            title="Semilla de Pasto"
            subtitle={`${totalHaPastos.toLocaleString()} ha`}
          >
            <DonutChart data={semillaPastoData} size={110} />
            <LegendRow data={semillaPastoData} />
          </Panel>
        )}
        {cfg.riego_pasto !== false && (
          <Panel
            title="Riego en Pastos"
            subtitle={`${totalHaPastos.toLocaleString()} ha`}
          >
            <DonutChart data={riegoPastoData} size={110} />
            <LegendRow data={riegoPastoData} />
          </Panel>
        )}
      </div>
    </SectionBlock>
  </div>
);

// ─────────────────────────────────────────────────────────────
// TAB: RIESGOS & SUELO
// ─────────────────────────────────────────────────────────────
const TabRiesgos = ({ cfg }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
    <div
      style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}
    >
      {cfg.clima_risk !== false && (
        <Panel
          title="Riesgo Climático"
          subtitle={`Total: ${climaRiskData
            .reduce((s, d) => s + d.value, 0)
            .toLocaleString()}`}
        >
          <DonutChart data={climaRiskData} size={120} />
          <LegendRow data={climaRiskData} />
        </Panel>
      )}
      {cfg.suelo_risk !== false && (
        <Panel
          title="Riesgo de Suelo"
          subtitle={`Total: ${sueloRiskData
            .reduce((s, d) => s + d.value, 0)
            .toLocaleString()}`}
        >
          <DonutChart data={sueloRiskData} size={120} />
          <LegendRow data={sueloRiskData} />
        </Panel>
      )}
      {cfg.manejo_risk !== false && (
        <Panel
          title="Riesgo de Manejo"
          subtitle={`Total: ${manejoRiskData
            .reduce((s, d) => s + d.value, 0)
            .toLocaleString()}`}
        >
          <DonutChart data={manejoRiskData} size={120} />
          <LegendRow data={manejoRiskData} />
        </Panel>
      )}
    </div>
    {cfg.alertas !== false && (
      <Panel
        title="Alertas Agroclimáticas por Región"
        subtitle={`Total: ${alertasData
          .reduce((s, d) => s + d.total, 0)
          .toLocaleString()} alertas`}
      >
        <ResponsiveContainer width="100%" height={190}>
          <BarChart data={alertasData} layout="vertical" barCategoryGap="18%">
            <XAxis
              type="number"
              tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              dataKey="region"
              type="category"
              tick={{ fill: C.txm, fontSize: 9.5, fontFamily: F }}
              axisLine={false}
              tickLine={false}
              width={78}
            />
            <Tooltip
              contentStyle={TT_STYLE}
              formatter={(v) => [`${v} alertas`]}
            />
            <Legend
              wrapperStyle={{ fontSize: 9.5, fontFamily: F }}
              iconSize={8}
            />
            <Bar
              dataKey="climaticas"
              stackId="a"
              fill={C.b500}
              name={`Climáticas (${alertasData.reduce(
                (s, d) => s + d.climaticas,
                0
              )})`}
            />
            <Bar
              dataKey="edafologicas"
              stackId="a"
              fill={C.a400}
              name={`Edafológicas (${alertasData.reduce(
                (s, d) => s + d.edafologicas,
                0
              )})`}
            />
            <Bar
              dataKey="plagasEnf"
              stackId="a"
              fill={C.r500}
              name={`Plagas/Enf. (${alertasData.reduce(
                (s, d) => s + d.plagasEnf,
                0
              )})`}
              radius={[0, 5, 5, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </Panel>
    )}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {cfg.tipo_suelo_reg !== false && (
        <Panel
          title="Tipo de Suelo por Región"
          subtitle={`Total: ${tipoSueloRegion
            .reduce(
              (s, d) => s + d.franco + d.arcilloso + d.arenoso + d.mixto,
              0
            )
            .toLocaleString()} registros`}
        >
          <ResponsiveContainer width="100%" height={215}>
            <BarChart
              data={tipoSueloRegion}
              layout="vertical"
              barCategoryGap="18%"
            >
              <XAxis
                type="number"
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                dataKey="region"
                type="category"
                tick={{ fill: C.txm, fontSize: 9.5, fontFamily: F }}
                axisLine={false}
                tickLine={false}
                width={78}
              />
              <Tooltip contentStyle={TT_STYLE} formatter={(v) => [`${v}`]} />
              <Legend
                wrapperStyle={{ fontSize: 9, fontFamily: F }}
                iconSize={8}
              />
              <Bar
                dataKey="franco"
                stackId="a"
                fill={C.a500}
                name={`Franco (${tipoSueloRegion.reduce(
                  (s, d) => s + d.franco,
                  0
                )})`}
              />
              <Bar
                dataKey="arcilloso"
                stackId="a"
                fill={C.a700}
                name={`Arcilloso (${tipoSueloRegion.reduce(
                  (s, d) => s + d.arcilloso,
                  0
                )})`}
              />
              <Bar
                dataKey="arenoso"
                stackId="a"
                fill={C.a200}
                name={`Arenoso (${tipoSueloRegion.reduce(
                  (s, d) => s + d.arenoso,
                  0
                )})`}
              />
              <Bar
                dataKey="mixto"
                stackId="a"
                fill={C.a400}
                name={`Mixto (${tipoSueloRegion.reduce(
                  (s, d) => s + d.mixto,
                  0
                )})`}
                radius={[0, 5, 5, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      )}
      {cfg.vocacion_reg !== false && (
        <Panel
          title="Vocación de Suelo por Región"
          subtitle={`Total: ${vocacionRegion
            .reduce(
              (s, d) => s + d.agricola + d.pecuaria + d.forestal + d.urbana,
              0
            )
            .toLocaleString()} registros`}
        >
          <ResponsiveContainer width="100%" height={215}>
            <BarChart
              data={vocacionRegion}
              layout="vertical"
              barCategoryGap="18%"
            >
              <XAxis
                type="number"
                tick={{ fill: C.txl, fontSize: 9, fontFamily: F }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                dataKey="region"
                type="category"
                tick={{ fill: C.txm, fontSize: 9.5, fontFamily: F }}
                axisLine={false}
                tickLine={false}
                width={78}
              />
              <Tooltip contentStyle={TT_STYLE} formatter={(v) => [`${v}`]} />
              <Legend
                wrapperStyle={{ fontSize: 9, fontFamily: F }}
                iconSize={8}
              />
              <Bar
                dataKey="agricola"
                stackId="a"
                fill={C.g500}
                name={`Agrícola (${vocacionRegion.reduce(
                  (s, d) => s + d.agricola,
                  0
                )})`}
              />
              <Bar
                dataKey="pecuaria"
                stackId="a"
                fill={C.a400}
                name={`Pecuaria (${vocacionRegion.reduce(
                  (s, d) => s + d.pecuaria,
                  0
                )})`}
              />
              <Bar
                dataKey="forestal"
                stackId="a"
                fill={C.g700}
                name={`Forestal (${vocacionRegion.reduce(
                  (s, d) => s + d.forestal,
                  0
                )})`}
              />
              <Bar
                dataKey="urbana"
                stackId="a"
                fill={C.txl}
                name={`Urbana (${vocacionRegion.reduce(
                  (s, d) => s + d.urbana,
                  0
                )})`}
                radius={[0, 5, 5, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      )}
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────
// TAB: HUELLA AMBIENTAL
// ─────────────────────────────────────────────────────────────
const TabHuella = ({ cfg }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
    {/* FORESTAL */}
    <SectionBlock title="Cobertura Forestal">
      {cfg.defo_kpi !== false && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <KPICard
            label="Ha Analizadas"
            value="12,400"
            unit="ha"
            sub="Cobertura forestal"
            color={C.g500}
          />
          <KPICard
            label="Ha Deforestadas"
            value="2,530"
            unit="ha"
            sub="Este período"
            trend={-8.1}
            color={C.r600}
            bg={C.r100}
          />
          <KPICard
            label="Ha Reforestadas"
            value="1,850"
            unit="ha"
            sub="Programas activos"
            trend={14.2}
            color={C.g500}
          />
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {cfg.gauge_defo !== false && (
          <Panel
            title="Balance Reforestación / Deforestación"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <GaugeBalance
              value={Math.round((1850 / 2530) * 100)}
              label="Reforestado vs. Deforestado (meta ≥ 100%)"
            />
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 10,
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  background: C.r100,
                  color: C.r600,
                  borderRadius: 7,
                  padding: "3px 11px",
                  fontSize: 9,
                  fontWeight: 600,
                  fontFamily: F,
                }}
              >
                Deforest. 2,530 ha
              </span>
              <span
                style={{
                  background: C.g50,
                  color: C.g600,
                  borderRadius: 7,
                  padding: "3px 11px",
                  fontSize: 9,
                  fontWeight: 600,
                  fontFamily: F,
                }}
              >
                Reforest. 1,850 ha
              </span>
            </div>
            <div
              style={{
                marginTop: 8,
                background: C.r100,
                border: `1px solid ${C.r200}`,
                borderRadius: 9,
                padding: "5px 16px",
              }}
            >
              <p
                style={{
                  color: C.r600,
                  fontSize: 11,
                  fontWeight: 700,
                  fontFamily: F,
                  margin: 0,
                }}
              >
                Balance neto: −680 ha
              </p>
            </div>
          </Panel>
        )}
        {cfg.causa_defo !== false && (
          <Panel
            title="Distribución por Causa"
            subtitle="Porcentaje y hectáreas"
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: 10,
                alignItems: "center",
              }}
            >
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie
                    data={deforestacionPieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    dataKey="ha"
                    strokeWidth={0}
                    label={({ pct }) => `${pct}%`}
                    labelLine
                    style={{ fontSize: 9 }}
                  >
                    {deforestacionPieData.map((d, i) => (
                      <Cell key={i} fill={d.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TT_STYLE}
                    formatter={(v, n, p) => [
                      `${p.payload.pct}% · ${v.toLocaleString()} ha`,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 7,
                  minWidth: 140,
                }}
              >
                {deforestacionPieData.map((d, i) => (
                  <div
                    key={i}
                    style={{
                      background: C.surface,
                      border: `1px solid ${C.border}`,
                      borderRadius: 9,
                      padding: "7px 11px",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 5 }}
                    >
                      <div
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: 2,
                          background: d.fill,
                        }}
                      />
                      <span
                        style={{
                          fontSize: 9,
                          color: C.txm,
                          fontWeight: 600,
                          fontFamily: F,
                        }}
                      >
                        {d.name}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 7, paddingLeft: 12 }}>
                      <span
                        style={{
                          fontSize: 13,
                          color: d.fill,
                          fontWeight: 700,
                          fontFamily: F,
                        }}
                      >
                        {d.pct}%
                      </span>
                      <span
                        style={{
                          fontSize: 9,
                          color: C.txl,
                          fontFamily: F,
                          fontWeight: 300,
                        }}
                      >
                        {d.ha.toLocaleString()} ha
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        )}
      </div>
    </SectionBlock>

    {/* CARBONO */}
    <SectionBlock title="Balance de Carbono">
      {cfg.co2_kpi !== false && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <KPICard
            label="Emisiones Totales"
            value={co2Emision.toLocaleString()}
            unit="t CO₂e"
            sub="Año 2024"
            trend={-6.2}
            color={C.r600}
            bg={C.r100}
          />
          <KPICard
            label="Capturas Totales"
            value={co2Captura.toLocaleString()}
            unit="t CO₂e"
            sub="Año 2024"
            trend={12.4}
            color={C.g500}
          />
          <KPICard
            label="Balance Neto"
            value={(co2Captura - co2Emision).toLocaleString()}
            unit="t CO₂e"
            sub="Capturas − Emisiones"
            color={C.r600}
            bg={C.r100}
          />
          <KPICard
            label="Productores Neutros"
            value="18%"
            sub="214 productores"
            trend={4.1}
            color={C.a600}
            bg={C.a100}
          />
        </div>
      )}
      {cfg.co2_prod !== false && (
        <Panel
          title="Mix de Productores: Tasa Captura / Emisión"
          subtitle={`Total: ${totalProductores.toLocaleString()} productores`}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              alignItems: "center",
            }}
          >
            <DonutChart data={co2ProductoresData} size={160} />
            <LegendRow
              data={co2ProductoresData.map((d) => ({
                ...d,
                value: Math.round((d.value / 100) * totalProductores),
              }))}
            />
          </div>
        </Panel>
      )}
    </SectionBlock>

    {/* AGUA */}
    <SectionBlock title="Gestión del Agua">
      {cfg.agua_kpi !== false && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <KPICard
            label="Consumo Total Anual"
            value="49,800"
            unit="m³"
            sub="Promedio: 62 m³/ha"
            trend={-4.1}
            color={C.b600}
            bg={C.b100}
          />
          <KPICard
            label="Fincas Con Riego"
            value="620"
            sub="52% de 1,192 fincas"
            trend={3.8}
            color={C.b600}
            bg={C.b100}
          />
          <KPICard
            label="Fincas con Déficit Hídrico"
            value={totalFincasDeficit.toLocaleString()}
            sub="34% del total de fincas"
            trend={2.1}
            color={C.r600}
            bg={C.r100}
          />
        </div>
      )}
      {cfg.origen_agua !== false && (
        <Panel
          title="Origen del Agua de Riego"
          subtitle={`Total: ${origenAguaData
            .reduce((s, d) => s + d.fincas, 0)
            .toLocaleString()} fincas — incluye sin riego`}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              alignItems: "center",
            }}
          >
            <DonutChart data={origenAguaData} size={160} />
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {origenAguaData.map((d, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: C.surfaceAlt,
                    border: `1px solid ${C.border}`,
                    borderRadius: 10,
                    padding: "9px 13px",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        background: d.fill,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontSize: 10.5,
                        color: C.txm,
                        fontWeight: 500,
                        fontFamily: F,
                      }}
                    >
                      {d.name}
                    </span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span
                      style={{
                        fontSize: 15,
                        color: d.fill,
                        fontWeight: 700,
                        fontFamily: F,
                        display: "block",
                      }}
                    >
                      {d.value}%
                    </span>
                    <p
                      style={{
                        fontSize: 9,
                        color: C.txl,
                        fontFamily: F,
                        fontWeight: 300,
                        margin: 0,
                      }}
                    >
                      {d.fincas.toLocaleString()} fincas
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      )}
    </SectionBlock>
  </div>
);

const riesgoColor = { Bajo: C.g500, Medio: C.a500, Alto: C.r600 };

const TabTerritorios = ({ cfg }) => {
  const mapRef = React.useRef(null);
  const pinnedPointRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const markersRef = React.useRef([]);
  const [filtroActividad, setFiltroActividad] = useState("Todos");
  const [filtroRiesgo, setFiltroRiesgo] = useState("Todos");
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [pinnedPoint, setPinnedPoint] = useState(null);

  const datosFiltrados = territoriosData.filter(
    (d) =>
      (filtroActividad === "Todos" || d.actividad === filtroActividad) &&
      (filtroRiesgo === "Todos" || d.riesgo === filtroRiesgo)
  );

  React.useEffect(() => {
    pinnedPointRef.current = pinnedPoint;
  }, [pinnedPoint]);

  React.useEffect(() => {
    if (!mapRef.current) return;
    const map = new maplibregl.Map({
      container: mapRef.current,
      style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
      center: [-84.1, 9.9],
      zoom: 7.2,
    });
    mapInstanceRef.current = map;
    return () => map.remove();
  }, []);

  React.useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    datosFiltrados.forEach((d) => {
      const el = document.createElement("div");
      const size = Math.max(14, d.ha / 60);
      el.style.cssText = `
        width: ${size}px; height: ${size}px;
        border-radius: 50%;
        background: ${riesgoColor[d.riesgo]};
        border: 2px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.25);
        cursor: pointer;
        opacity: 0.88;
        transition: transform 0.15s;
      `;
      el.addEventListener("mouseenter", () => {
        el.style.transform = "scale(1.3)";
        if (!pinnedPointRef.current) setSelectedPoint(d);
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "scale(1)";
        if (!pinnedPointRef.current) setSelectedPoint(null);
      });
      el.addEventListener("click", () => {
        setPinnedPoint((prev) => (prev?.id === d.id ? null : d));
        setSelectedPoint(d);
      });
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([d.lng, d.lat])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [datosFiltrados]);

  const selectStyle = {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: "5px 10px",
    color: C.tx,
    fontSize: 10.5,
    fontFamily: F,
    outline: "none",
    cursor: "pointer",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 10,
        }}
      >
        <KPICard
          label="Regiones Cubiertas"
          value="7"
          sub="De 7 provincias"
          color={C.g500}
        />
        <KPICard
          label="Consultas Mapeadas"
          value={territoriosData.length}
          sub="Con coordenadas"
          color={C.g500}
        />
        <KPICard
          label="Con Alerta Activa"
          value={
            territoriosData.filter((d) => d.alerta !== "Sin alerta activa")
              .length
          }
          sub="Requieren atención"
          color={C.r600}
          bg={C.r100}
        />
        <KPICard
          label="Ha Totales"
          value={territoriosData.reduce((s, d) => s + d.ha, 0).toLocaleString()}
          unit="ha"
          sub="En territorio mapeado"
          color={C.b600}
          bg={C.b100}
        />
      </div>

      <div style={{ display: "flex", gap: 14 }}>
        {/* Mapa */}
        <div
          style={{
            flex: 1,
            borderRadius: 12,
            overflow: "hidden",
            border: `1px solid ${C.border}`,
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              position: "absolute",
              top: 12,
              left: 12,
              zIndex: 10,
              background: "rgba(255,255,255,0.95)",
              borderRadius: 10,
              padding: "8px 12px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            <select
              style={selectStyle}
              value={filtroActividad}
              onChange={(e) => setFiltroActividad(e.target.value)}
            >
              {["Todos", "Ganadería", "Cultivos"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
            <select
              style={selectStyle}
              value={filtroRiesgo}
              onChange={(e) => setFiltroRiesgo(e.target.value)}
            >
              {["Todos", "Bajo", "Medio", "Alto"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          <div ref={mapRef} style={{ height: 480, width: "100%" }} />
        </div>

        {/* Panel lateral */}
        <div
          style={{
            width: 240,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div
            style={{
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: 12,
              padding: "14px 16px",
            }}
          >
            <p
              style={{
                color: C.txm,
                fontSize: 10,
                fontFamily: F,
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                margin: "0 0 10px",
              }}
            >
              {selectedPoint ? selectedPoint.region : "Selecciona un punto"}
            </p>
            {selectedPoint ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <span style={{ color: C.txl, fontSize: 10, fontFamily: F }}>
                    Actividad
                  </span>
                  <span
                    style={{
                      color: C.tx,
                      fontSize: 10,
                      fontFamily: F,
                      fontWeight: 600,
                    }}
                  >
                    {selectedPoint.subActividad}
                  </span>
                </div>
                <div>
                  <p
                    style={{
                      color: C.txl,
                      fontSize: 9,
                      fontFamily: F,
                      margin: "0 0 2px",
                    }}
                  >
                    Productor
                  </p>
                  <p
                    style={{
                      color: C.tx,
                      fontSize: 10.5,
                      fontFamily: F,
                      fontWeight: 600,
                      margin: 0,
                    }}
                  >
                    {selectedPoint.productor}
                  </p>
                </div>
                <div>
                  <p
                    style={{
                      color: C.txl,
                      fontSize: 9,
                      fontFamily: F,
                      margin: "0 0 2px",
                    }}
                  >
                    Finca
                  </p>
                  <p
                    style={{
                      color: C.tx,
                      fontSize: 10.5,
                      fontFamily: F,
                      fontWeight: 600,
                      margin: 0,
                    }}
                  >
                    {selectedPoint.finca}
                  </p>
                </div>
                <div>
                  <p
                    style={{
                      color: C.txl,
                      fontSize: 9,
                      fontFamily: F,
                      margin: "0 0 2px",
                    }}
                  >
                    Coordenadas
                  </p>
                  <p
                    style={{
                      color: C.tx,
                      fontSize: 10,
                      fontFamily: F,
                      fontWeight: 500,
                      margin: 0,
                    }}
                  >
                    {selectedPoint.lat.toFixed(4)},{" "}
                    {selectedPoint.lng.toFixed(4)}
                  </p>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    paddingTop: 4,
                    borderTop: `1px solid ${C.border}`,
                  }}
                >
                  <div>
                    <p
                      style={{
                        color: C.txl,
                        fontSize: 9,
                        fontFamily: F,
                        margin: "0 0 2px",
                      }}
                    >
                      Ha
                    </p>
                    <p
                      style={{
                        color: C.tx,
                        fontSize: 11,
                        fontFamily: F,
                        fontWeight: 700,
                        margin: 0,
                      }}
                    >
                      {selectedPoint.ha.toLocaleString()}
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p
                      style={{
                        color: C.txl,
                        fontSize: 9,
                        fontFamily: F,
                        margin: "0 0 2px",
                      }}
                    >
                      Monto
                    </p>
                    <p
                      style={{
                        color: C.g600,
                        fontSize: 11,
                        fontFamily: F,
                        fontWeight: 700,
                        margin: 0,
                      }}
                    >
                      ${(selectedPoint.monto / 1000000).toFixed(1)}M
                    </p>
                  </div>
                </div>
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <span style={{ color: C.txl, fontSize: 10, fontFamily: F }}>
                    Monto
                  </span>
                  <span
                    style={{
                      color: C.tx,
                      fontSize: 10,
                      fontFamily: F,
                      fontWeight: 600,
                    }}
                  >
                    ${(selectedPoint.monto / 1000000).toFixed(1)}M
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 4,
                    background: C.a100,
                    borderRadius: 8,
                    padding: "6px 10px",
                  }}
                >
                  <p
                    style={{
                      color: C.a700,
                      fontSize: 9.5,
                      fontFamily: F,
                      fontWeight: 600,
                      margin: 0,
                    }}
                  >
                    ⚠ {selectedPoint.alerta}
                  </p>
                </div>
              </div>
            ) : (
              <p
                style={{
                  color: C.txl,
                  fontSize: 10,
                  fontFamily: F,
                  fontWeight: 300,
                  margin: 0,
                }}
              >
                Pasa el cursor sobre un punto del mapa para ver los detalles.
              </p>
            )}
          </div>

          <div
            style={{
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: 12,
              padding: "14px 16px",
            }}
          >
            <p
              style={{
                color: C.txm,
                fontSize: 10,
                fontFamily: F,
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                margin: "0 0 10px",
              }}
            >
              Leyenda
            </p>
            {Object.entries(riesgoColor).map(([label, color]) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 6,
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: color,
                  }}
                />
                <span style={{ fontSize: 10, color: C.txm, fontFamily: F }}>
                  {label}
                </span>
              </div>
            ))}
            <p
              style={{
                color: C.txl,
                fontSize: 9,
                fontFamily: F,
                fontWeight: 300,
                margin: "8px 0 0",
              }}
            >
              El tamaño representa las hectáreas
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// TABS DEFINITION
// ─────────────────────────────────────────────────────────────
const TABS = [
  { id: "resumen", label: "Resumen" },
  { id: "cartera", label: "Cartera" },
  { id: "productores", label: "Productores" },
  { id: "cultivos", label: "Cultivos" },
  { id: "ganaderia", label: "Ganadería" },
  { id: "riesgos", label: "Riesgos y Suelo" },
  { id: "huella", label: "Huella Ambiental" },
  { id: "territorios", label: "Territorios" },
];

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export default function AgroclimaticaV7() {
  const [tab, setTab] = useState("resumen");
  const [modalOpen, setModalOpen] = useState(false);
  const [chartConfig, setChartConfig] = useState({});
  const [filters, setFilters] = useState({
    desde: "2024-01-01",
    hasta: "2024-12-31",
    dpto: "Todos",
    sucursal: "Todas",
    agente: "",
  });

  const [aiOpen, setAiOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [modoGlobal, setModoGlobal] = useState("consultas");
  const setF = (k, v) => setFilters((f) => ({ ...f, [k]: v }));
  const toggleChart = useCallback(
    (id, val) => setChartConfig((c) => ({ ...c, [id]: val })),
    []
  );
  const sendMessage = async () => {
    if (!aiInput.trim() || aiLoading) return;

    const userMsg = { role: "user", content: aiInput };
    const updatedMessages = [...aiMessages, userMsg];
    setAiMessages(updatedMessages);
    setAiInput("");
    setAiLoading(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `Eres un analista de datos agrícolas experto. 
  Tienes acceso a los siguientes datos del dashboard de Agroclimatica:
  - Total consultas: ${totalConsultas}, aprobadas: ${totalAprobadas}
  - Ha analizadas: ${haAnalizadas}, ha aprobadas: ${haAprobadas}
  - Mix de riesgo: Bajo ${mixRiesgoData[0].value} (${
            mixRiesgoData[0].pct
          }%), Medio ${mixRiesgoData[1].value} (${
            mixRiesgoData[1].pct
          }%), Alto ${mixRiesgoData[2].value} (${mixRiesgoData[2].pct}%)
  - Actividad: Ganadería ${actividadData[0].value} consultas, Cultivos ${
            actividadData[1].value
          } consultas
  - Total productores: ${totalProductores}
  - Cabezas de ganado: ${totalCabezas}, Ha en pastos: ${totalHaPastos}
  - CO2: Emisiones ${co2Emision} t, Capturas ${co2Captura} t, Balance ${
            co2Captura - co2Emision
          } t
  - Cultivos principales por ha: ${haCultivosData
    .map((d) => `${d.cultivo} ${d.ha.toLocaleString()}ha`)
    .join(", ")}
  Responde en español, de forma concisa y directa. Si te preguntan algo fuera del contexto de estos datos, redirige la conversación al análisis de la cartera.`,
          messages: updatedMessages,
        }),
      });

      const data = await response.json();
      const assistantMsg = {
        role: "assistant",
        content: data.content[0].text,
      };
      setAiMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Error al conectar con el modelo. Intenta de nuevo.",
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const selectStyle = {
    background: "#f8faf9",
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: "6px 10px",
    color: C.tx,
    fontSize: 10.5,
    fontFamily: F,
    outline: "none",
    cursor: "pointer",
  };
  const inputStyle = { ...selectStyle, cursor: "text" };

  const tabContent = {
    resumen: (
      <TabResumen
        cfg={chartConfig}
        modoGlobal={modoGlobal}
        setModoGlobal={setModoGlobal}
      />
    ),
    cartera: (
      <TabCartera
        cfg={chartConfig}
        modoGlobal={modoGlobal}
        setModoGlobal={setModoGlobal}
      />
    ),
    cultivos: (
      <TabCultivos
        cfg={chartConfig}
        modoGlobal={modoGlobal}
        setModoGlobal={setModoGlobal}
      />
    ),
    productores: (
      <TabProductores
        cfg={chartConfig}
        modoGlobal={modoGlobal}
        setModoGlobal={setModoGlobal}
      />
    ),
    ganaderia: (
      <TabGanaderia
        cfg={chartConfig}
        modoGlobal={modoGlobal}
        setModoGlobal={setModoGlobal}
      />
    ),
    riesgos: (
      <TabRiesgos
        cfg={chartConfig}
        modoGlobal={modoGlobal}
        setModoGlobal={setModoGlobal}
      />
    ),
    huella: (
      <TabHuella
        cfg={chartConfig}
        modoGlobal={modoGlobal}
        setModoGlobal={setModoGlobal}
      />
    ),
    territorios: (
      <TabTerritorios
        cfg={chartConfig}
        modoGlobal={modoGlobal}
        setModoGlobal={setModoGlobal}
      />
    ),
  };

  const AIBar = () => (
    <div
      style={{
        borderBottom: `1px solid ${C.border}`,
        background: C.surface,
      }}
    >
      <div
        onClick={() => setAiOpen((o) => !o)}
        style={{
          maxWidth: 1560,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "9px 28px",
          cursor: "pointer",
          borderTop: `2px solid ${C.accent}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: C.accent,
              boxShadow: `0 0 6px ${C.accent}`,
            }}
          />
          <span
            style={{
              color: C.txm,
              fontSize: 11,
              fontFamily: F,
              fontWeight: 600,
            }}
          >
            Inteligencia de Cartera
          </span>
          <span
            style={{
              color: C.txl,
              fontSize: 10,
              fontFamily: F,
              fontWeight: 300,
            }}
          >
            — Consulta tus datos en lenguaje natural
          </span>
        </div>
        <span style={{ color: C.txl, fontSize: 10, fontFamily: F }}>
          {aiOpen ? "▲ Cerrar" : "▼ Abrir"}
        </span>
      </div>

      {aiOpen && (
        <div
          style={{
            maxWidth: 1560,
            margin: "0 auto",
            padding: "0 28px 16px",
          }}
        >
          <div
            style={{
              maxHeight: 280,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              padding: "12px 0",
              borderTop: `1px solid ${C.border}`,
            }}
          >
            {aiMessages.length === 0 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[
                  "¿Cuál es el nivel de riesgo promedio de la cartera?",
                  "¿Qué cultivo tiene mayor superficie sembrada?",
                  "¿Cómo está el balance de CO₂?",
                  "¿Cuántos productores aplican MIP?",
                ].map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setAiInput(q)}
                    style={{
                      background: C.g50,
                      border: `1px solid ${C.g200}`,
                      borderRadius: 20,
                      padding: "5px 12px",
                      fontSize: 10,
                      color: C.g600,
                      fontFamily: F,
                      cursor: "pointer",
                      fontWeight: 500,
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            {aiMessages.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent:
                    msg.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "72%",
                    background: msg.role === "user" ? C.accent : C.surfaceAlt,
                    color: msg.role === "user" ? "#ffffff" : C.tx,
                    border: `1px solid ${
                      msg.role === "user" ? C.accent : C.border
                    }`,
                    borderRadius:
                      msg.role === "user"
                        ? "12px 12px 2px 12px"
                        : "12px 12px 12px 2px",
                    padding: "8px 12px",
                    fontSize: 11,
                    fontFamily: F,
                    fontWeight: 300,
                    lineHeight: 1.5,
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {aiLoading && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div
                  style={{
                    background: C.surfaceAlt,
                    border: `1px solid ${C.border}`,
                    borderRadius: "12px 12px 12px 2px",
                    padding: "8px 14px",
                    fontSize: 11,
                    color: C.txl,
                    fontFamily: F,
                  }}
                >
                  Analizando datos...
                </div>
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <input
              type="text"
              placeholder="Pregunta sobre tu cartera..."
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              style={{
                flex: 1,
                background: C.surfaceAlt,
                border: `1px solid ${C.border}`,
                borderRadius: 9,
                padding: "8px 14px",
                fontSize: 11,
                fontFamily: F,
                color: C.tx,
                outline: "none",
              }}
            />
            <button
              onClick={sendMessage}
              disabled={aiLoading || !aiInput.trim()}
              style={{
                background: aiLoading || !aiInput.trim() ? C.border : C.accent,
                color: "white",
                border: "none",
                borderRadius: 9,
                padding: "8px 18px",
                fontSize: 11,
                fontFamily: F,
                fontWeight: 600,
                cursor: aiLoading || !aiInput.trim() ? "default" : "pointer",
                transition: "background 0.15s",
              }}
            >
              Enviar
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F }}>
      <style>{`
  @import url('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
  @import url('https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { font-family: 'Poppins', sans-serif; background: #f4f7f6; }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: #f4f7f6; }
  ::-webkit-scrollbar-thumb { background: ${C.borderStrong}; border-radius: 3px; }
  input[type=date]::-webkit-calendar-picker-indicator { opacity: 0.4; cursor: pointer; }
  button:focus, select:focus, input:focus { outline: none; }
  text { text-shadow: none !important; filter: none !important; }
  .leaflet-container { z-index: 1; }
`}</style>

      <ConfigModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        config={chartConfig}
        onChange={toggleChart}
      />

      {/* ────────── STICKY HEADER ────────── */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 200,
          background: C.hdrBg,
          borderBottom: `1px solid ${C.hdrBorder}`,
          boxShadow: "0 2px 12px rgba(15,31,20,0.06)",
        }}
      >
        {/* Filter row */}
        <div
          style={{
            maxWidth: 1560,
            margin: "0 auto",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 14,
            padding: "12px 28px",
            borderBottom: `1px solid ${C.border}`,
          }}
        >
          {/* Filters */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 10,
              flex: 1,
              flexWrap: "wrap",
            }}
          >
            {[
              { k: "desde", l: "Desde", t: "date", w: 116 },
              { k: "hasta", l: "Hasta", t: "date", w: 116 },
            ].map((f) => (
              <div
                key={f.k}
                style={{ display: "flex", flexDirection: "column", gap: 3 }}
              >
                <label
                  style={{
                    color: C.txl,
                    fontSize: 8,
                    fontFamily: F,
                    fontWeight: 500,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  {f.l}
                </label>
                <input
                  type={f.t}
                  style={{ ...inputStyle, width: f.w }}
                  value={filters[f.k]}
                  onChange={(e) => setF(f.k, e.target.value)}
                />
              </div>
            ))}
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <label
                style={{
                  color: C.txl,
                  fontSize: 8,
                  fontFamily: F,
                  fontWeight: 500,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                Departamento
              </label>
              <select
                style={{ ...selectStyle, width: 132 }}
                value={filters.dpto}
                onChange={(e) => setF("dpto", e.target.value)}
              >
                {[
                  "Todos",
                  "San José",
                  "Alajuela",
                  "Heredia",
                  "Cartago",
                  "Guanacaste",
                  "Puntarenas",
                  "Limón",
                ].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <label
                style={{
                  color: C.txl,
                  fontSize: 8,
                  fontFamily: F,
                  fontWeight: 500,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                Sucursal
              </label>
              <select
                style={{ ...selectStyle, width: 132 }}
                value={filters.sucursal}
                onChange={(e) => setF("sucursal", e.target.value)}
              >
                {[
                  "Todas",
                  "Central Norte",
                  "Central Sur",
                  "Pacífico Central",
                  "Caribe",
                  "Chorotega",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <label
                style={{
                  color: C.txl,
                  fontSize: 8,
                  fontFamily: F,
                  fontWeight: 500,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                Agente
              </label>
              <input
                type="text"
                placeholder="Nombre del agente"
                style={{ ...inputStyle, width: 148 }}
                value={filters.agente}
                onChange={(e) => setF("agente", e.target.value)}
              />
            </div>
          </div>

          {/* Actions */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: C.surfaceAlt,
                border: `1px solid ${C.border}`,
                borderRadius: 9,
                padding: 3,
                gap: 2,
              }}
            >
              {["consultas", "monto"].map((m) => (
                <button
                  key={m}
                  onClick={() => setModoGlobal(m)}
                  style={{
                    background: modoGlobal === m ? C.accent : "transparent",
                    color: modoGlobal === m ? "white" : C.txl,
                    border: "none",
                    borderRadius: 7,
                    padding: "5px 12px",
                    cursor: "pointer",
                    fontSize: 10,
                    fontFamily: F,
                    fontWeight: 600,
                    transition: "all 0.15s",
                  }}
                >
                  {m === "consultas" ? "Consultas / Ha" : "Monto Colocado"}
                </button>
              ))}
            </div>
            <button
              onClick={() => setModalOpen(true)}
              style={{
                background: "transparent",
                border: `1px solid ${C.accent}`,
                borderRadius: 9,
                padding: "7px 16px",
                cursor: "pointer",
                color: C.accent,
                fontSize: 11,
                fontFamily: F,
                fontWeight: 600,
                letterSpacing: "0.01em",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = C.g50;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              Configurar Tablero
            </button>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: C.g50,
                border: `1px solid ${C.g200}`,
                borderRadius: 8,
                padding: "6px 12px",
              }}
            >
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: C.g500,
                }}
              />
              <span
                style={{
                  color: C.g600,
                  fontSize: 9.5,
                  fontWeight: 600,
                  fontFamily: F,
                }}
              >
                EN VIVO
              </span>
            </div>
          </div>
        </div>

        <AIBar />

        {/* Tab bar */}
        <div
          style={{
            maxWidth: 1560,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            gap: 0,
            padding: "0 24px",
            overflowX: "auto",
          }}
        >
          {TABS.map(({ id, label }) => {
            const active = tab === id;
            const hasHidden = (CHART_REGISTRY[id] || []).some(
              (c) => chartConfig[c.id] === false
            );
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                style={{
                  padding: "11px 20px",
                  border: "none",
                  cursor: "pointer",
                  background: "transparent",
                  borderBottom: active
                    ? `2px solid ${C.accent}`
                    : "2px solid transparent",
                  color: active ? C.accent : C.txl,
                  fontSize: 11,
                  fontFamily: F,
                  fontWeight: active ? 600 : 400,
                  whiteSpace: "nowrap",
                  transition: "color 0.15s",
                  position: "relative",
                }}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.color = C.txm;
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.color = C.txl;
                }}
              >
                {label}
                {hasHidden && (
                  <span
                    style={{
                      position: "absolute",
                      top: 7,
                      right: 7,
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      background: C.a500,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ────────── CONTENT ────────── */}
      <div style={{ maxWidth: 1560, margin: "0 auto", padding: "22px 28px" }}>
        {/* Page title */}
        <div
          style={{
            marginBottom: 18,
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h1
              style={{
                color: C.tx,
                fontSize: 18,
                fontWeight: 600,
                fontFamily: F,
                margin: 0,
                letterSpacing: "-0.01em",
              }}
            >
              {TABS.find((t) => t.id === tab)?.label}
            </h1>
            <p
              style={{
                color: C.txl,
                fontSize: 10.5,
                margin: "3px 0 0",
                fontFamily: F,
                fontWeight: 300,
              }}
            >
              {filters.dpto !== "Todos" ? `${filters.dpto} · ` : ""}
              {filters.sucursal !== "Todas" ? `${filters.sucursal} · ` : ""}
              {filters.desde} — {filters.hasta}
            </p>
          </div>
          <button
            style={{
              background: C.surface,
              color: C.txm,
              border: `1px solid ${C.border}`,
              borderRadius: 9,
              padding: "7px 16px",
              fontSize: 10.5,
              cursor: "pointer",
              fontFamily: F,
              fontWeight: 500,
              letterSpacing: "0.01em",
            }}
          >
            Exportar
          </button>
        </div>

        {tabContent[tab]}

        <p
          style={{
            color: C.txll,
            fontSize: 9.5,
            fontFamily: F,
            fontWeight: 300,
            textAlign: "center",
            paddingTop: 24,
            paddingBottom: 8,
          }}
        >
          Agroclimatica BI Platform v7.0 &nbsp;·&nbsp; Datos ilustrativos
          &nbsp;·&nbsp; © 2024
        </p>
      </div>
    </div>
  );
}
