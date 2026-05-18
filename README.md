# pildora

App movil personal en React Native con Expo + TypeScript para recordar y registrar toma diaria de pildoras anticonceptivas.

## Stack
- Expo (React Native)
- TypeScript
- Expo Router
- SQLite local (`expo-sqlite`)
- Notificaciones locales (`expo-notifications`)
- Zustand
- date-fns

## Avisos
- Esta app ayuda a recordar y registrar tu tratamiento, pero no reemplaza la orientacion de un profesional de salud.
- Este pronostico es aproximado. Durante el uso de anticonceptivos hormonales, la ovulacion puede no ocurrir, por eso este calendario es solo referencial.

## Requisitos
- Node.js LTS
- Android Studio + Device Manager
- Visual Studio Code

## Instalacion
```bash
cd C:\Proyectos\pildora
npm install
```

## Ejecutar
```bash
cd C:\Proyectos\pildora
npx expo start
```

Luego:
1. Abrir Android Studio Device Manager y levantar un emulador Android.
2. En la terminal de Expo presionar `a`.

## Estructura principal
- `app/` rutas y pantallas
- `src/database/` SQLite, migraciones y queries
- `src/features/` logica de pildoras, notificaciones, menstrual y tracking
- `src/components/` componentes reutilizables
- `src/store/` estado local

## Notas tecnicas
- Base local: `pildora.db`.
- Sin login, sin registro, sin Supabase, sin Firebase.
- Datos almacenados solo en SQLite local.

## Abrir en Visual Studio Code
```bash
cd C:\Proyectos\pildora
code .
```
