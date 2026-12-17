import Tactics from "../../domainCore/Tactics";

// Tekeekö tämä ylipäätään jotain niin merkittävää että tarvitaan DomainEngine?
//      - valitaan enumeista (MasterTactic jne)
//      - lätkitään pelaajia lineupin mukaiseen muotoon
// - tuleeko controllerilta tänne draft, joko tulevan matsin edellinen versio tai ekalla rundilla viime matsin lopullinen, jolloin täällä
// ei tarvitse tietää matsista mitään
// - sen sijaan pitänee hakea ajantasainen pelaajatieto nimenomaan tänne?
// eli mikä itse asiassa tulee olemaan tämän scope? lähinnä kai Tactics-olion alustamisen orkestrointi ja validointi?
// lisähuomio; pitäisi olla interaktiivinen prosessi, jota voi säätää ennen tallennusta; kuinka toteutetaan?
//  - pohjimmiltaan contraintit oltava frontissa
//  - mutta logiikka backista, miten?

export const configureTactics = (fromDraft: Tactics): Tactics => {
 
    // placeholding...
    return fromDraft;
}