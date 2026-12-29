<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../custom_components/crono_thermostat/brand/dark_icon.png">
    <img src="../custom_components/crono_thermostat/brand/icon.png" width="88" height="88" alt="">
  </picture><br>
  Crono Thermostat
</h1>

<p align="center">Programma il riscaldamento stanza per stanza con i termostati che hai già in Home Assistant.</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=danielebuso&amp;repository=ha-crono-thermostat&amp;category=integration"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" width="255" height="40" alt="Apri Crono Thermostat nel Marketplace di Home Assistant"></a>
</p>

<p align="center">
  <a href="../README.md">🇬🇧 English</a> &nbsp;·&nbsp;
  <a href="../dev/README.md">🛠️ Sviluppo e test</a>
</p>

<p align="center">
  <a href="https://github.com/danielebuso/ha-crono-thermostat/actions/workflows/checks.yml"><img src="https://github.com/danielebuso/ha-crono-thermostat/actions/workflows/checks.yml/badge.svg?branch=main&amp;event=push" alt="Build e test"></a>&nbsp;<a href="https://github.com/danielebuso/ha-crono-thermostat/releases"><img src="https://img.shields.io/github/v/release/danielebuso/ha-crono-thermostat?include_prereleases&amp;label=release" alt="Ultima release, beta incluse"></a>
  <a href="../dev/README.md#build-and-test"><img src="https://img.shields.io/badge/dynamic/xml?url=https%3A%2F%2Fgithub.com%2Fdanielebuso%2Fha-crono-thermostat%2Freleases%2Flatest%2Fdownload%2Fcoverage.svg&amp;query=(%2F%2F*%5Blocal-name()%3D%22text%22%5D)%5Blast()%5D&amp;label=coverage&amp;color=238636" alt="Copertura dei test Python per l’ultima versione stabile"></a>&nbsp;<a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-087eb4" alt="Licenza MIT"></a>
</p>

<picture>
  <source media="(max-width: 600px)" srcset="media/boost-mobile-it.gif">
  <img src="media/boost-it.gif" alt="Due tocchi portano il soggiorno da 19 a 20 °C. Un tocco sulla freccia ripristina il programma. La camera resta a 17 °C.">
</picture>

Due tocchi su **+** portano la temperatura impostata in soggiorno da 19 a 20 °C. La camera resta a 17 °C.

In **Programma**, tocca **+** o **−** per cambiare la temperatura per un’ora. A ogni modifica il timer riparte. Tocca **Fino alle…** per scegliere una durata o la freccia accanto all’orario per riprendere il programma.

## Programma settimanale

Tocca il grafico per vedere le fasce di oggi. Puoi modificare la settimana e le temperature anche quando il programma è sospeso. In **Temperature** scegli i valori di **Notte**, **Giorno** e **Comfort** per la stanza. Se porti **Comfort** da 20,5 a 21 °C, tutte le fasce arancioni della stanza passano a 21 °C.

<picture>
  <source media="(max-width: 600px)" srcset="media/week-it.png">
  <img src="media/schedule-it.png" alt="Tema scuro con la fascia attiva, il programma della settimana e le temperature della zona.">
</picture>

In **Programma** scegli un giorno. La prima fascia inizia a mezzanotte. Aggiungi le altre fasce a intervalli di mezz’ora e assegna a ciascuna una temperatura oppure **Off**. Tocca **Salva giornata**. Per ripetere gli stessi orari dal lunedì al venerdì, imposta il lunedì, tocca **Copia in…**, seleziona gli altri quattro giorni e tocca **Salva e copia**.

Per sospendere il programma tocca la modalità sotto la temperatura impostata e scegli **Assente** o **Off**. Per tornare al programma tocca **Riprendi**.

- **Assente** mantiene 16 °C nelle nuove zone, entro i limiti del termostato. Le zone esistenti conservano la temperatura salvata. Per cambiarla, apri **Impostazioni → Dispositivi e servizi → Crono Thermostat** e tocca l’ingranaggio accanto alla zona.
- **Off** spegne il riscaldamento. La protezione antigelo dipende dall’impianto.

Il programma segue il fuso orario di Home Assistant e funziona anche a plancia chiusa. Crono imposta la temperatura e, quando serve, cambia la modalità del termostato tra `heat` e `off`. È il termostato a decidere quando scaldare. Se lo segnala, la scheda mostra **In funzione** o **In attesa**.

## Compatibilità

- Home Assistant 2026.12.1 o successivo, con le temperature in °C.
- Un termostato registrato come entità `climate`, con una sola temperatura da impostare e le modalità `heat` e `off`.

Crono gestisce solo il riscaldamento. Per configurarlo bastano la plancia e le impostazioni dell’integrazione. Non servono YAML, helper, script, automazioni o template.

## Installazione

1. [Apri Crono Thermostat nel Marketplace](https://my.home-assistant.io/redirect/marketplace_repository/?owner=danielebuso&repository=ha-crono-thermostat&category=integration) e aggiungilo come **Integrazione**. Se richiesto, collega GitHub. Puoi anche aprire **Impostazioni → Marketplace**, scegliere l’aggiunta tramite link e incollare `https://github.com/danielebuso/ha-crono-thermostat`.
2. Installa, riavvia Home Assistant e ricarica la plancia. La scheda è inclusa nell’integrazione.

<details>
<summary>Installazione o aggiornamento manuale</summary>

Scarica `crono-thermostat-<versione>.zip` dalla [pagina delle release](https://github.com/danielebuso/ha-crono-thermostat/releases) ed estrailo nella cartella di configurazione di Home Assistant. Verifica che esista il file `custom_components/crono_thermostat/manifest.json`. L’altro archivio, `crono_thermostat.zip`, è per il Marketplace.

Per aggiornare Crono, sostituisci la cartella dell’integrazione. Riavvia Home Assistant e ricarica la plancia. Le zone, i programmi e le schede restano configurati.

</details>

## Configura la prima stanza

1. Apri **Impostazioni → Dispositivi e servizi → Aggiungi integrazione** e cerca **Crono Thermostat**. Seleziona un termostato. Se lasci il nome vuoto, Crono usa quello dell’entità.
2. Modifica la plancia e scegli **Aggiungi scheda → Per scheda → Crono Thermostat**. Seleziona la zona e salva. Se la scheda non compare subito, ricarica la pagina.
3. Tocca **Anteprima** per confrontare la temperatura impostata sul termostato con quella prevista dal programma. Puoi modificare temperature e orari senza inviare comandi al termostato.
4. Controlla se altre automazioni o programmi regolano lo stesso termostato. Con un account amministratore, apri **Anteprima → Vai alle impostazioni**, tocca l’ingranaggio accanto alla zona e seleziona **Attiva il controllo del termostato**.

**Crono applica subito la fascia in corso.** Il riscaldamento potrebbe accendersi o spegnersi. Ripeti la procedura per le altre stanze.

<details>
<summary>Guarda la plancia e le schermate sul telefono</summary>

![Plancia con una stanza in Manuale e una in Anteprima](dashboard.png)

<img src="manual.png" alt="Modalità manuale" width="32%"> <img src="overview.png" alt="Programma di oggi" width="32%"> <img src="week.png" alt="Programma settimanale" width="32%">

</details>

## Kiosk Satellite

Sul tablet a parete, installa la [card di Crono per Kiosk Satellite](https://github.com/danielebuso/kiosk-satellite-crono-thermostat/blob/main/docs/it.md#installazione) e seleziona il sensore di zona di Crono per ogni stanza. Puoi regolare la temperatura e cambiare modalità dal tablet. Per modificare la settimana o le temperature delle fasce, tocca **Programma e temperature** per aprire Home Assistant.

![Sei stanze simulate su una plancia nativa di Kiosk Satellite](media/kiosk.png)

## Modifiche manuali

**Per una modifica veloce**, mentre sei in **Programma** regola la temperatura sul termostato, sulla sua scheda in Home Assistant o sulla scheda di Crono. Il programma riprende un’ora dopo l’ultima modifica. Se alzi la temperatura alle 17:00 e la abbassi alle 17:55, il programma riprende alle 18:55.

**Per scegliere la durata**, tocca la modalità sotto la temperatura impostata, poi **Manuale**. Scegli **Prossima fascia**, **Senza scadenza**, **1 ora**, **2 ore** o **4 ore**. Il Manuale parte appena tocchi la durata. Da quel momento puoi regolare la temperatura senza spostare la scadenza, anche se hai scelto **1 ora**.

Durante il Manuale, tocca **Fino alle…** per vedere a che ora termina ciascuna opzione e scegliere una nuova durata.

Perché Crono riconosca la modifica, il termostato deve essere in modalità riscaldamento e comunicare prima la temperatura impostata da Crono e poi il nuovo valore.

## Spegnere e riaccendere il termostato

Se spegni il termostato mentre Crono è in **Programma** o in **Manuale**, Crono passa a **Off** e annulla l’eventuale modifica manuale. Il riscaldamento resta spento anche al cambio di fascia e dopo un riavvio. Una fascia **Off** programmata termina invece all’ora prevista.

Quando riaccendi il termostato, Crono riprende la fascia in corso. Se la fascia è **Off**, Crono passa in **Manuale** per un’ora alla temperatura impostata sul termostato. Se entro cinque secondi il termostato non comunica un valore valido, Crono gli invia di nuovo il comando di spegnimento.

Queste regole valgono anche quando è un’automazione ad accendere o spegnere il termostato. In **Anteprima** e in **Assente** la modalità resta invariata.

## Riavvio e disattivazione

Quando Home Assistant è spento, i cambi di fascia non arrivano al termostato. Al riavvio Crono ripristina la modalità attiva. Se nel frattempo è scaduta la modifica manuale, applica la fascia in corso.

Se disattivi il controllo, la zona torna in **Anteprima** e il termostato mantiene l’ultima impostazione.

## Automazioni

Ogni zona ha un sensore con gli attributi `control`, `mode`, `target` e `until`. L’attributo `next_change` indica il prossimo cambio di fascia anche in Manuale. Nel campo `climate` di entrambe le azioni indica l’entità `climate` del termostato.

- `crono_thermostat.set_program` salva il programma settimanale, le temperature o entrambi. In `levels` indica `t1`, `t2` e `t3`. Aggiungi `away` solo se vuoi modificare anche la temperatura di Assente.
- `crono_thermostat.set_mode` cambia modalità. Per avviare il timer di un’ora, indica `mode: manual`, `duration: auto` e la temperatura desiderata in `temperature`. Se il Manuale è già attivo, usa `duration: adjust` per regolare la temperatura come sulla scheda o `duration: keep` per lasciare invariata la scadenza.

## Rimozione e assistenza

Disattiva il controllo e rimuovi la zona dall’integrazione. **Questa operazione cancella il programma della stanza.** Per disinstallare Crono, rimuovi prima le schede e le zone, poi disinstalla l’integrazione e riavvia Home Assistant.

[Segnala un problema](https://github.com/danielebuso/ha-crono-thermostat/issues/new?template=bug_report.yml) indicando le versioni di Home Assistant e Crono, l’integrazione del termostato e i passaggi per riprodurre il problema. Rimuovi dati personali e credenziali da immagini e log.

[Licenza MIT](../LICENSE) · [Licenza di Lit](../custom_components/crono_thermostat/frontend/THIRD_PARTY.txt)
