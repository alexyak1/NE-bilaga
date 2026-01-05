/**
 * Help Tooltip Component
 * Provides contextual help for NE-bilaga form fields
 */

/**
 * Help content for each NE field
 */
const helpContent = {
    // Intäkter
    R1: {
        title: 'R1 - Momspliktiga intäkter',
        description: 'Försäljning av varor och tjänster där du tar ut moms (25%, 12% eller 6%). Detta är din huvudsakliga omsättning.'
    },
    R2: {
        title: 'R2 - Momsfria intäkter',
        description: 'Försäljning som är undantagen från moms, t.ex. sjukvård, utbildning, eller export utanför EU.'
    },
    
    // Kostnader
    R5: {
        title: 'R5 - Varor, material och tjänster',
        description: 'Inköp av varor för vidareförsäljning, råmaterial, och underentreprenörer. Detta är ofta din största kostnad om du säljer fysiska produkter.'
    },
    R6: {
        title: 'R6 - Övriga externa kostnader',
        description: 'Alla andra driftskostnader: hyra, el, telefon, försäkringar, marknadsföring, kontorsmaterial, resor, representation m.m.'
    },
    R7: {
        title: 'R7 - Anställd personal',
        description: 'Löner, sociala avgifter och andra personalkostnader för eventuella anställda. OBS: Din egen "lön" som enskild näringsidkare redovisas inte här.'
    },
    R8: {
        title: 'R8 - Räntekostnader',
        description: 'Räntekostnader på lån som används i verksamheten, t.ex. företagslån eller krediter.'
    },
    
    // Avskrivningar
    R10: {
        title: 'R10 - Avskrivningar',
        description: 'Årlig värdeminskning på inventarier, maskiner och immateriella tillgångar. Vanligtvis 20-30% av restvärdet per år (räkenskapsenlig avskrivning).'
    },
    
    // Varulager
    inventoryStart: {
        title: 'Ingående lager (1 januari)',
        description: 'Värdet på ditt varulager vid årets början. Om du inte har något varulager (t.ex. konsult), sätt detta till 0.'
    },
    inventoryEnd: {
        title: 'Utgående lager (31 december)',
        description: 'Värdet på ditt varulager vid årets slut. En ökning av lagret ökar ditt resultat, en minskning minskar det.'
    },
    
    // Skattemässiga justeringar
    R13: {
        title: 'R13 - Ej avdragsgilla kostnader',
        description: 'Kostnader som du bokfört men som inte är avdragsgilla skattemässigt: representation över 300 kr, böter, gåvor (med undantag), personliga levnadskostnader.'
    },
    R14: {
        title: 'R14 - Ej skattepliktiga intäkter',
        description: 'Intäkter som du bokfört men som inte ska beskattas. Exempel: vissa försäkringsersättningar, skattefria bidrag.'
    },
    R15: {
        title: 'R15 - Ej bokförda skattepliktiga intäkter',
        description: 'Intäkter som ska beskattas men som du inte bokfört. Ovanligt i normal bokföring.'
    },
    R16: {
        title: 'R16 - Ej bokförda avdragsgilla kostnader',
        description: 'Kostnader som är avdragsgilla men som du inte bokfört. T.ex. om du glömt bokföra en kostnad.'
    },
    
    // Avdrag och avsättningar
    R34: {
        title: 'R34 - Periodiseringsfond',
        description: 'Du kan sätta av max 30% av ditt överskott till periodiseringsfond. Detta skjuter upp beskattningen i upp till 6 år. Bra för att jämna ut inkomster mellan år.'
    },
    R38: {
        title: 'R38 - Pensionssparavdrag',
        description: 'Avdrag för inbetalningar till privat pensionssparande (IPS). Max 35% av inkomsten, dock högst ett prisbasbelopp (57 300 kr för 2024).'
    },
    
    // Egenavgifter
    R40: {
        title: 'R40 - Debiterade egenavgifter',
        description: 'Egenavgifter som Skatteverket debiterade dig föregående år. Dessa läggs till ditt resultat eftersom de redan dragits av i bokföringen.'
    },
    R41: {
        title: 'R41 - Påförda egenavgifter',
        description: 'Slutligt påförda egenavgifter från föregående års taxering. Korrigering av tidigare beräknade avgifter.'
    },
    
    // Resultat
    R11: {
        title: 'R11 - Bokfört resultat',
        description: 'Ditt resultat enligt bokföringen, innan skattemässiga justeringar. Detta är intäkter minus kostnader och avskrivningar.'
    },
    R17: {
        title: 'R17 - Sammanlagt resultat',
        description: 'Bokfört resultat justerat för skattemässiga skillnader (R13-R16). Detta är grunden för beräkning av överskott/underskott.'
    },
    R21: {
        title: 'R21 - Min andel av resultatet',
        description: 'Din andel av verksamhetens resultat. För enskild firma utan delägare är detta samma som R17.'
    },
    R42: {
        title: 'R42 - Resultat före egenavgifter',
        description: 'Ditt resultat efter avdrag för periodiseringsfond, pension m.m., men innan årets egenavgifter dras av.'
    },
    R43: {
        title: 'R43 - Årets egenavgifter',
        description: 'Beräknade egenavgifter på årets resultat (ca 28,97%). Detta är din "arbetsgivaravgift" som enskild näringsidkare.'
    },
    R47: {
        title: 'R47 - Överskott',
        description: 'Ditt slutliga beskattningsbara överskott. Detta belopp läggs till din inkomst av tjänst och beskattas med kommunal- och statlig skatt.'
    },
    R48: {
        title: 'R48 - Underskott',
        description: 'Om du har underskott kan det rullas framåt till nästa år och kvittas mot framtida överskott. Det kan också i vissa fall kvittas mot kapitalinkomster.'
    }
};

/**
 * Get help content for a specific field
 * @param {string} fieldKey - The field key (e.g., 'R1', 'R11')
 * @returns {Object} Help content with title and description
 */
function getHelpContent(fieldKey) {
    return helpContent[fieldKey] || {
        title: 'Hjälp',
        description: 'Ingen hjälptext tillgänglig för detta fält.'
    };
}

/**
 * Create help tooltip state
 * @returns {Object} Help tooltip state object
 */
function createHelpState() {
    return {
        visible: false,
        currentField: null,
        title: '',
        description: '',
        
        show(fieldKey) {
            const content = getHelpContent(fieldKey);
            this.currentField = fieldKey;
            this.title = content.title;
            this.description = content.description;
            this.visible = true;
        },
        
        hide() {
            this.visible = false;
            this.currentField = null;
        },
        
        toggle(fieldKey) {
            if (this.visible && this.currentField === fieldKey) {
                this.hide();
            } else {
                this.show(fieldKey);
            }
        }
    };
}
