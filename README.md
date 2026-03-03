# rasperry-node-rfid

Versione modernizzata del progetto con una pipeline eventi RFID più robusta.

## Cosa è stato modernizzato

- **ES Modules** (`"type": "module"`) invece di vecchi pattern CommonJS.
- Pipeline orientata a classi con responsabilità separate:
  - `RssiSmoother`: smoothing esponenziale del segnale RSSI.
  - `SlidingWindowDeduplicator`: de-duplicazione su finestra temporale.
  - `ModernRfidPipeline`: orchestrazione eventi.
- Utilizzo di strutture moderne (`Map`, `EventEmitter`, `const/let`, arrow callbacks).
- Output JSON pronto per integrazione con backend o sistemi di monitoraggio.

## Esecuzione

```bash
npm run check
npm start
```

## Nota hardware

`SimulatedRfidReader` è una simulazione. Per uso reale su Raspberry Pi, sostituiscila con il driver del tuo lettore RFID (UART/SPI/GPIO) mantenendo lo stesso evento `read`.
