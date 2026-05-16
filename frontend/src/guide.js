const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  LevelFormat, PageNumber, Header, Footer, PageBreak,
  TabStopType, TabStopPosition
} = require("docx");
const fs = require("fs");

// ── Couleurs ──────────────────────────────────────────
const GREEN   = "1a5f3f";
const GOLD    = "b8860b";
const BLUE    = "1565C0";
const GRAY_BG = "F4F6F8";
const CODE_BG = "1E1E1E";
const CODE_FG = "D4D4D4";
const WHITE   = "FFFFFF";
const RED     = "C62828";
const BORDER  = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };
const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NO_BORDERS = { top: NO_BORDER, bottom: NO_BORDER, left: NO_BORDER, right: NO_BORDER };

// ── Helpers ───────────────────────────────────────────
const gap = (n = 1) => Array.from({ length: n }, () =>
  new Paragraph({ children: [new TextRun("")], spacing: { after: 60 } })
);

const h1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  children: [new TextRun({ text, color: WHITE, bold: true, size: 36, font: "Arial" })],
  shading: { fill: GREEN, type: ShadingType.CLEAR },
  spacing: { before: 400, after: 200 },
  indent: { left: 200, right: 200 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 3, color: GOLD } }
});

const h2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  children: [new TextRun({ text, color: GREEN, bold: true, size: 28, font: "Arial" })],
  spacing: { before: 300, after: 120 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: GREEN } }
});

const h3 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_3,
  children: [new TextRun({ text, color: BLUE, bold: true, size: 24, font: "Arial" })],
  spacing: { before: 240, after: 80 }
});

const h4 = (text) => new Paragraph({
  children: [new TextRun({ text, color: GOLD, bold: true, size: 22, font: "Arial" })],
  spacing: { before: 160, after: 60 }
});

const para = (text, opts = {}) => new Paragraph({
  children: [new TextRun({ text, size: 22, font: "Arial", ...opts })],
  spacing: { after: 120 }
});

const paras = (runs) => new Paragraph({
  children: runs,
  spacing: { after: 120 }
});

const run = (text, opts = {}) => new TextRun({ text, size: 22, font: "Arial", ...opts });
const bold = (text) => run(text, { bold: true });
const italic = (text) => run(text, { italics: true });
const code_inline = (text) => new TextRun({ text, font: "Courier New", size: 20, color: RED, bold: true });

const bullet = (text, level = 0) => new Paragraph({
  numbering: { reference: "bullets", level },
  children: [new TextRun({ text, size: 22, font: "Arial" })],
  spacing: { after: 80 }
});

const bulletMixed = (runs, level = 0) => new Paragraph({
  numbering: { reference: "bullets", level },
  children: runs,
  spacing: { after: 80 }
});

const numbered = (text, level = 0) => new Paragraph({
  numbering: { reference: "numbers", level },
  children: [new TextRun({ text, size: 22, font: "Arial" })],
  spacing: { after: 80 }
});

const codeBlock = (lines) => {
  const rows = lines.map(line =>
    new TableRow({
      children: [
        new TableCell({
          borders: NO_BORDERS,
          width: { size: 9000, type: WidthType.DXA },
          margins: { top: 60, bottom: 60, left: 160, right: 160 },
          shading: { fill: "1E2D3D", type: ShadingType.CLEAR },
          children: [new Paragraph({
            children: [new TextRun({ text: line, font: "Courier New", size: 18, color: "A8D8A8" })],
            spacing: { after: 0 }
          })]
        })
      ]
    })
  );
  return new Table({
    width: { size: 9000, type: WidthType.DXA },
    columnWidths: [9000],
    rows,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 2, color: GOLD },
      bottom: { style: BorderStyle.SINGLE, size: 2, color: GOLD },
      left: { style: BorderStyle.SINGLE, size: 2, color: GOLD },
      right: { style: BorderStyle.SINGLE, size: 2, color: GOLD },
    }
  });
};

const infoBox = (title, lines) => new Table({
  width: { size: 9000, type: WidthType.DXA },
  columnWidths: [9000],
  rows: [
    new TableRow({ children: [
      new TableCell({
        borders: NO_BORDERS,
        width: { size: 9000, type: WidthType.DXA },
        shading: { fill: "E8F5E9", type: ShadingType.CLEAR },
        margins: { top: 100, bottom: 100, left: 200, right: 200 },
        children: [
          new Paragraph({ children: [new TextRun({ text: title, bold: true, color: GREEN, size: 22, font: "Arial" })], spacing: { after: 80 } }),
          ...lines.map(l => new Paragraph({ children: [new TextRun({ text: l, size: 20, font: "Arial" })], spacing: { after: 40 } }))
        ]
      })
    ]})
  ],
  borders: {
    top: { style: BorderStyle.SINGLE, size: 3, color: GREEN },
    bottom: { style: BorderStyle.SINGLE, size: 3, color: GREEN },
    left: { style: BorderStyle.THICK, size: 6, color: GREEN },
    right: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
  }
});

const warningBox = (title, lines) => new Table({
  width: { size: 9000, type: WidthType.DXA },
  columnWidths: [9000],
  rows: [
    new TableRow({ children: [
      new TableCell({
        borders: NO_BORDERS,
        width: { size: 9000, type: WidthType.DXA },
        shading: { fill: "FFF8E1", type: ShadingType.CLEAR },
        margins: { top: 100, bottom: 100, left: 200, right: 200 },
        children: [
          new Paragraph({ children: [new TextRun({ text: title, bold: true, color: "B8860B", size: 22, font: "Arial" })], spacing: { after: 80 } }),
          ...lines.map(l => new Paragraph({ children: [new TextRun({ text: l, size: 20, font: "Arial" })], spacing: { after: 40 } }))
        ]
      })
    ]})
  ],
  borders: {
    top: { style: BorderStyle.SINGLE, size: 2, color: "B8860B" },
    bottom: { style: BorderStyle.SINGLE, size: 2, color: "B8860B" },
    left: { style: BorderStyle.THICK, size: 6, color: "B8860B" },
    right: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
  }
});

const twoCol = (leftLabel, rightLabel, leftLines, rightLines) => new Table({
  width: { size: 9000, type: WidthType.DXA },
  columnWidths: [1800, 7200],
  rows: [
    new TableRow({ children: [
      new TableCell({
        borders: BORDERS,
        width: { size: 1800, type: WidthType.DXA },
        shading: { fill: "1a5f3f", type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        verticalAlign: "center",
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: leftLabel, bold: true, color: WHITE, size: 20, font: "Arial" })] })]
      }),
      new TableCell({
        borders: BORDERS,
        width: { size: 7200, type: WidthType.DXA },
        shading: { fill: GRAY_BG, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: rightLines.map(l => new Paragraph({ children: [new TextRun({ text: l, size: 20, font: "Arial" })], spacing: { after: 40 } }))
      })
    ]])
  ]
});

const schemaTable = (headers, rows) => {
  const colW = Math.floor(9000 / headers.length);
  const colWidths = headers.map(() => colW);

  return new Table({
    width: { size: 9000, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      new TableRow({
        children: headers.map(h => new TableCell({
          borders: BORDERS,
          width: { size: colW, type: WidthType.DXA },
          shading: { fill: GREEN, type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: h, bold: true, color: WHITE, size: 20, font: "Arial" })] })]
        }))
      }),
      ...rows.map((row, ri) => new TableRow({
        children: row.map(cell => new TableCell({
          borders: BORDERS,
          width: { size: colW, type: WidthType.DXA },
          shading: { fill: ri % 2 === 0 ? WHITE : GRAY_BG, type: ShadingType.CLEAR },
          margins: { top: 60, bottom: 60, left: 120, right: 120 },
          children: [new Paragraph({ children: [new TextRun({ text: cell, size: 19, font: "Arial" })] })]
        }))
      }))
    ]
  });
};

const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

// ════════════════════════════════════════════════════
// DOCUMENT
// ════════════════════════════════════════════════════
const doc = new Document({
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [
          { level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
          { level: 1, format: LevelFormat.BULLET, text: "\u25CB", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 1080, hanging: 360 } } } },
        ]
      },
      {
        reference: "numbers",
        levels: [
          { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
        ]
      }
    ]
  },
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 36, bold: true, font: "Arial", color: WHITE },
        paragraph: { spacing: { before: 400, after: 200 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial", color: GREEN },
        paragraph: { spacing: { before: 300, after: 120 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: BLUE },
        paragraph: { spacing: { before: 240, after: 80 }, outlineLevel: 2 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1200, right: 1080, bottom: 1200, left: 1080 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 3, color: GREEN } },
          children: [
            new TextRun({ text: "Guide Pédagogique — Prix d'Excellence de la Recherche Scientifique  |  ", size: 18, font: "Arial", color: "666666" }),
            new TextRun({ text: "Frontend React + Backend Spring Boot", size: 18, font: "Arial", color: GREEN, bold: true })
          ],
          spacing: { after: 100 }
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          border: { top: { style: BorderStyle.SINGLE, size: 2, color: GREEN } },
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "Page ", size: 18, font: "Arial", color: "888888" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, font: "Arial", color: "888888" }),
            new TextRun({ text: " / ", size: 18, font: "Arial", color: "888888" }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, font: "Arial", color: "888888" }),
          ],
          spacing: { before: 100 }
        })]
      })
    },
    children: [

      // ═══════════════════════════════════════
      // PAGE DE TITRE
      // ═══════════════════════════════════════
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 600, after: 200 },
        children: [new TextRun({ text: "🇧🇫  GUIDE PÉDAGOGIQUE COMPLET", size: 56, bold: true, font: "Arial", color: GREEN })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new TextRun({ text: "Prix d'Excellence de la Recherche Scientifique", size: 36, font: "Arial", color: GOLD, bold: true })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [new TextRun({ text: "Application Full-Stack : React + Spring Boot + PostgreSQL", size: 26, font: "Arial", color: "555555" })]
      }),
      new Table({
        width: { size: 9000, type: WidthType.DXA },
        columnWidths: [3000, 3000, 3000],
        rows: [new TableRow({ children: [
          new TableCell({ borders: BORDERS, shading: { fill: GREEN, type: ShadingType.CLEAR }, width: { size: 3000, type: WidthType.DXA }, margins: { top: 120, bottom: 120, left: 160, right: 160 },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Frontend", bold: true, color: WHITE, size: 22, font: "Arial" })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "React 18 + MUI", size: 18, color: WHITE, font: "Arial" })] })] }),
          new TableCell({ borders: BORDERS, shading: { fill: GOLD, type: ShadingType.CLEAR }, width: { size: 3000, type: WidthType.DXA }, margins: { top: 120, bottom: 120, left: 160, right: 160 },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Backend", bold: true, color: WHITE, size: 22, font: "Arial" })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Spring Boot 3 + JPA", size: 18, color: WHITE, font: "Arial" })] })] }),
          new TableCell({ borders: BORDERS, shading: { fill: BLUE, type: ShadingType.CLEAR }, width: { size: 3000, type: WidthType.DXA }, margins: { top: 120, bottom: 120, left: 160, right: 160 },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Base de données", bold: true, color: WHITE, size: 22, font: "Arial" })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "PostgreSQL 16", size: 18, color: WHITE, font: "Arial" })] })] }),
        ]})],
      }),
      ...gap(2),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Version 2.0  •  Mai 2025", size: 20, italics: true, color: "888888", font: "Arial" })] }),
      pageBreak(),

      // ═══════════════════════════════════════
      // CHAPITRE 1 — ARCHITECTURE GÉNÉRALE
      // ═══════════════════════════════════════
      h1("CHAPITRE 1 — L'ARCHITECTURE : COMMENT TOUT S'ARTICULE"),
      ...gap(),
      para("Avant de plonger dans le code, il faut comprendre la grande image. Ton application est composée de trois couches indépendantes qui communiquent entre elles.", { color: "333333" }),
      ...gap(),

      h2("1.1  La vue d'ensemble : le triangle Frontend / Backend / BDD"),
      ...gap(),
      infoBox("🏗️  Le schéma de communication", [
        "NAVIGATEUR  →  React (port 3000)",
        "       ↓  HTTP / JSON / multipart",
        "SERVEUR     →  Spring Boot (port 8080)",
        "       ↓  SQL / JDBC",
        "BASE        →  PostgreSQL (port 5432)",
      ]),
      ...gap(),
      para("Chaque couche a un rôle précis :"),
      bullet("React (Frontend) : construit l'interface que l'utilisateur voit et interagit. Il n'accède JAMAIS directement à la base de données."),
      bullet("Spring Boot (Backend) : reçoit les requêtes HTTP du frontend, applique la logique métier (validation, calculs, règles) et interroge la base."),
      bullet("PostgreSQL (BDD) : stocke toutes les données de manière persistante. Elle ne connaît pas le frontend, uniquement le backend."),
      ...gap(),

      h2("1.2  Le fichier api.js — le pont entre React et Spring Boot"),
      ...gap(),
      para("Dans ton projet React, le fichier services/api.js crée une instance Axios (bibliothèque HTTP) pré-configurée :"),
      codeBlock([
        "// src/services/api.js",
        "import axios from 'axios';",
        "",
        "const API = axios.create({",
        "  baseURL: 'http://localhost:8080/api',  // adresse du backend",
        "  timeout: 30000,                          // 30s avant abandon",
        "});",
        "",
        "export default API;",
      ]),
      ...gap(),
      para("Chaque fois que tu vois API.get('/dossiers') ou API.post('/dossiers-complet', data), c'est cet objet qui envoie une requête HTTP au serveur Spring Boot. Grâce à baseURL, tu n'écris jamais l'URL complète à chaque fois."),
      ...gap(),

      h2("1.3  CORS — pourquoi Spring Boot accepte les requêtes venant de React"),
      ...gap(),
      para("Par défaut, un navigateur BLOQUE les requêtes entre deux origines différentes (port 3000 et port 8080 = deux origines). C'est la politique CORS (Cross-Origin Resource Sharing). Sans configuration, le navigateur affiche 'CORS Error' et la requête échoue."),
      ...gap(),
      para("Dans application.properties, ces lignes autorisent React à communiquer avec Spring :"),
      codeBlock([
        "spring.web.cors.allowed-origins=http://localhost:3000",
        "spring.web.cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS",
        "spring.web.cors.allowed-headers=*",
      ]),
      ...gap(),
      infoBox("💡 Ce que ça veut dire ligne par ligne", [
        "allowed-origins    → Seul React sur le port 3000 peut appeler le backend",
        "allowed-methods    → Les verbes HTTP autorisés (GET=lire, POST=créer, PUT=modifier, DELETE=supprimer, OPTIONS=vérification préalable du navigateur)",
        "allowed-headers=*  → Tous les en-têtes HTTP sont acceptés (dont Content-Type)",
      ]),
      ...gap(),
      pageBreak(),

      // ═══════════════════════════════════════
      // CHAPITRE 2 — LE MODÈLE DE DONNÉES
      // ═══════════════════════════════════════
      h1("CHAPITRE 2 — LE MODÈLE DE DONNÉES (JPA / HIBERNATE)"),
      ...gap(),
      para("Le modèle de données est la description de toutes les tables de ta base de données, exprimée en Java. Spring Boot utilise JPA (Java Persistence API) et Hibernate pour faire la traduction automatique entre les classes Java et les tables SQL."),
      ...gap(),

      h2("2.1  L'annotation @Entity — transformer une classe en table"),
      ...gap(),
      codeBlock([
        "@Entity          // Cette classe devient une table en BDD",
        "@Data            // Lombok génère automatiquement getters/setters/equals/hashCode",
        "public class Candidat {",
        "",
        "    @Id                                          // Clé primaire",
        "    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-incrément (1,2,3...)",
        "    private Long id;",
        "",
        "    private String nom;      // colonne VARCHAR",
        "    private String email;    // colonne VARCHAR",
        "    private LocalDate dateNaissance;  // colonne DATE",
        "}",
      ]),
      ...gap(),
      para("Hibernate lit ces annotations au démarrage et génère le SQL correspondant. Avec ddl-auto=update, il crée ou modifie la table automatiquement sans que tu écrives de SQL manuellement."),
      ...gap(),

      h2("2.2  La relation @ManyToOne — comment les tables sont liées"),
      ...gap(),
      para("Un dossier appartient à un seul candidat (ManyToOne = plusieurs dossiers pour un candidat). Cette relation crée une CLEF ÉTRANGÈRE dans la table dossier."),
      codeBlock([
        "// Dans Dossier.java",
        "@ManyToOne(cascade = CascadeType.ALL)",
        "// cascade = ALL : si on sauvegarde le Dossier, le Candidat est sauvegardé aussi",
        "// On n'a pas besoin d'appeler candidatRepository.save(candidat) séparément",
        "@JoinColumn(name = \"candidat_id\")",
        "// nom de la colonne en BDD qui stocke la clé étrangère",
        "private Candidat candidat;",
      ]),
      ...gap(),
      infoBox("📌 Schéma des tables générées", [
        "TABLE candidat         TABLE dossier",
        "──────────────         ─────────────────────────────",
        "id (PK)            ←── candidat_id (FK)",
        "nom                    domaine",
        "prenom                 volet",
        "email                  titre_oeuvre",
        "telephone              statut",
        "...                    ...",
      ]),
      ...gap(),

      h2("2.3  La relation Formation → Dossier ET Formation → Candidat"),
      ...gap(),
      para("C'est le cœur de la correction du bug 'candidat_id NULL'. L'ancienne entité Formation ne liait qu'au Dossier :"),
      codeBlock([
        "// ❌ AVANT — candidat_id toujours NULL",
        "@ManyToOne",
        "@JoinColumn(name = \"dossier_id\")",
        "private Dossier dossier;",
        "// → pas de colonne candidat_id dans la table, donc NULL",
      ]),
      ...gap(),
      codeBlock([
        "// ✅ APRÈS — Formation.java corrigé",
        "@ManyToOne(fetch = FetchType.LAZY)",
        "@JoinColumn(name = \"dossier_id\", nullable = false)",
        "private Dossier dossier;   // lien au dossier parent",
        "",
        "@ManyToOne(fetch = FetchType.LAZY)",
        "@JoinColumn(name = \"candidat_id\")  // ← colonne ajoutée en BDD",
        "private Candidat candidat;          // ← maintenant renseigné dans le service",
      ]),
      ...gap(),
      para("La deuxième relation crée physiquement la colonne candidat_id dans la table formation. Mais elle sera NULL si on ne la renseigne pas dans le code Java — c'est exactement ce que fait le service."),
      ...gap(),

      h2("2.4  @Column — contrôler les colonnes finement"),
      ...gap(),
      codeBlock([
        "@Column(length = 3000)           // VARCHAR(3000) au lieu de 255 par défaut",
        "private String resume;",
        "",
        "@Column(name = \"details\", length = 2000)  // nom de colonne explicite",
        "private String details;                    // évite les confusions details/description",
        "",
        "@Column(columnDefinition = \"TEXT\")  // type TEXT illimité pour JSON",
        "private String publications;",
      ]),
      ...gap(),

      h2("2.5  Le champ publications — stocker du JSON dans PostgreSQL"),
      ...gap(),
      para("Les publications ne méritent pas une table séparée car on n'a pas besoin de les filtrer individuellement. On les stocke comme une chaîne JSON dans une colonne TEXT :"),
      codeBlock([
        "// En BDD : colonne TEXT contenant quelque chose comme :",
        "// [{\"libelle\":\"Mon article\",\"url\":\"https://...\",\"annee\":\"2024\"}]",
        "",
        "@Column(columnDefinition = \"TEXT\")",
        "private String publications;",
      ]),
      ...gap(),
      para("Le frontend envoie JSON.stringify(publications) dans le champ de formulaire, Spring Boot le reçoit comme une String, et le sauvegarde tel quel. Pour lire les publications, le frontend parse la String avec JSON.parse()."),
      ...gap(),

      h2("2.6  Les deux fichiers application.properties"),
      ...gap(),
      schemaTable(
        ["Propriété", "application-create.properties", "application-update.properties"],
        [
          ["ddl-auto", "create-drop", "update"],
          ["Comportement", "Supprime ET recrée toutes les tables à chaque démarrage", "Ajoute/modifie les colonnes manquantes sans effacer les données"],
          ["Quand l'utiliser", "UNE SEULE FOIS pour initialiser le nouveau schéma", "En production quotidienne"],
          ["Risque", "⚠️ Toutes les données existantes sont perdues", "✅ Aucune perte de données"],
        ]
      ),
      ...gap(),
      warningBox("⚠️  Procédure correcte de migration", [
        "Étape 1 : Renomme application-create.properties en application.properties",
        "Étape 2 : Lance le serveur Spring Boot → toutes les tables sont recréées",
        "Étape 3 : Arrête le serveur",
        "Étape 4 : Remplace application.properties par le contenu de application-update.properties",
        "Étape 5 : Relance → travail normal, données préservées",
      ]),
      ...gap(),
      pageBreak(),

      // ═══════════════════════════════════════
      // CHAPITRE 3 — LE BACKEND SPRING BOOT
      // ═══════════════════════════════════════
      h1("CHAPITRE 3 — LE BACKEND SPRING BOOT EN DÉTAIL"),
      ...gap(),

      h2("3.1  L'architecture en couches : Controller → Service → Repository"),
      ...gap(),
      para("Spring Boot organise le code en trois couches. Chaque couche a une responsabilité unique :"),
      ...gap(),
      schemaTable(
        ["Couche", "Annotation", "Rôle", "Exemple"],
        [
          ["Controller", "@RestController", "Reçoit les requêtes HTTP, lit les paramètres, retourne la réponse", "DossierCompletController.java"],
          ["Service", "@Service", "Contient la logique métier (calculs, règles, assemblage)", "FormationService.java"],
          ["Repository", "@Repository", "Parle à la base de données via JPA", "FormationRepository.java"],
        ]
      ),
      ...gap(),
      para("La règle d'or : le Controller appelle le Service, le Service appelle le Repository. Jamais dans l'autre sens. Jamais le Controller n'appelle directement le Repository."),
      ...gap(),

      h2("3.2  DossierCompletController — décortiqué ligne par ligne"),
      ...gap(),
      codeBlock([
        "@RestController           // Combinaison de @Controller + @ResponseBody",
        "// Signifie : cette classe gère des requêtes HTTP et retourne du JSON/texte directement",
        "",
        "@RequestMapping(\"/api\")  // Toutes les routes de ce contrôleur commencent par /api",
        "",
        "@CrossOrigin(origins = \"http://localhost:3000\")",
        "// Autorise React (port 3000) à appeler ce contrôleur",
        "// Sans ça, le navigateur bloque la requête (erreur CORS)",
        "",
        "public class DossierCompletController {",
        "",
        "    @Autowired            // Spring injecte automatiquement ces objets",
        "    private DossierRepository dossierRepository;  // accès BDD",
        "",
        "    @Autowired",
        "    private FileStorageService fileStorageService; // gestion des fichiers",
      ]),
      ...gap(),
      codeBlock([
        "    @PostMapping(\"/dossiers-complet\")",
        "    // Répond à POST http://localhost:8080/api/dossiers-complet",
        "    // C'est exactement ce qu'appelle le frontend : API.post('/dossiers-complet')",
        "",
        "    public ResponseEntity<?> createComplet(",
        "        @RequestParam(\"nom\") String nom,",
        "        // @RequestParam lit un champ dans le formulaire multipart",
        "        // C'est le nom qu'on a mis dans formDataToSend.append('nom', ...)",
        "",
        "        @RequestParam(value = \"sexe\", required = false) String sexe,",
        "        // required = false : le champ est optionnel",
        "        // Si absent, sexe vaudra null (pas d'erreur 400)",
        "",
        "        @RequestParam(value = \"fiche\", required = false) MultipartFile fiche,",
        "        // MultipartFile = type Java pour représenter un fichier uploadé",
        "        // Spring lit le fichier depuis la requête HTTP",
        "    ) { ... }",
      ]),
      ...gap(),
      infoBox("🔑  @RequestParam vs @RequestBody", [
        "@RequestBody    → lit du JSON dans le corps de la requête (Content-Type: application/json)",
        "@RequestParam   → lit des champs dans un formulaire (Content-Type: multipart/form-data)",
        "",
        "Le bug original venait de là : le controller utilisait @RequestBody mais React",
        "envoyait du multipart/form-data avec des fichiers → les données arrivaient null.",
      ]),
      ...gap(),

      h2("3.3  ResponseEntity — contrôler la réponse HTTP"),
      ...gap(),
      codeBlock([
        "// ResponseEntity<?> permet de choisir le code HTTP retourné",
        "",
        "return ResponseEntity.ok(saved);",
        "// → HTTP 200 OK avec le dossier en JSON dans le corps",
        "",
        "return ResponseEntity.status(500).body(\"Erreur : \" + e.getMessage());",
        "// → HTTP 500 Internal Server Error avec le message d'erreur",
        "",
        "return ResponseEntity.noContent().build();",
        "// → HTTP 204 No Content (utilisé pour DELETE : succès sans données à retourner)",
      ]),
      ...gap(),
      para("Le frontend peut lire ces codes pour afficher les bons messages à l'utilisateur : si status >= 400, c'est une erreur, Axios lance une exception qui est attrapée dans le bloc catch."),
      ...gap(),

      h2("3.4  FormationService — corriger candidat_id NULL"),
      ...gap(),
      para("Voici le cœur de la correction. L'ancien code créait la Formation sans lui assigner de Candidat. Le nouveau code :"),
      codeBlock([
        "public Formation create(Long dossierId, String type, ...) throws IOException {",
        "",
        "    // 1. Chercher le Dossier en BDD",
        "    Dossier dossier = dossierRepository.findById(dossierId)",
        "        .orElseThrow(() -> new RuntimeException(\"Dossier introuvable : \" + dossierId));",
        "    // orElseThrow = si le dossier n'existe pas, lancer une exception",
        "    // (au lieu de retourner null et provoquer une NullPointerException plus tard)",
        "",
        "    Formation formation = new Formation();",
        "    formation.setDossier(dossier);       // dossier_id = renseigné ✅",
        "",
        "    // 2. CORRECTION CLEF : récupérer le Candidat depuis le Dossier",
        "    if (dossier.getCandidat() != null) {",
        "        formation.setCandidat(dossier.getCandidat()); // candidat_id = renseigné ✅",
        "    }",
        "",
        "    // 3. CORRECTION details : on reçoit parfois 'details', parfois 'description'",
        "    if (details != null && !details.isBlank()) {",
        "        formation.setDetails(details);   // colonne details en BDD = renseignée ✅",
        "    }",
        "",
        "    // 4. Fichier (optionnel)",
        "    if (fichier != null && !fichier.isEmpty()) {",
        "        String path = fileStorageService.storeFile(fichier); // sauvegarde le fichier",
        "        formation.setFichier(path);      // stocke le chemin en BDD",
        "    }",
        "",
        "    return formationRepository.save(formation);  // INSERT en BDD",
        "}",
      ]),
      ...gap(),

      h2("3.5  FormationRepository — les requêtes BDD sans SQL"),
      ...gap(),
      para("Spring Data JPA génère automatiquement les requêtes SQL à partir des noms de méthodes. C'est ce qu'on appelle les 'query methods' :"),
      codeBlock([
        "public interface FormationRepository extends JpaRepository<Formation, Long> {",
        "",
        "    // Spring génère : SELECT * FROM formation WHERE dossier_id = ?",
        "    List<Formation> findByDossierId(Long dossierId);",
        "",
        "    // Spring génère : SELECT * FROM formation WHERE dossier_id = ? AND type = ?",
        "    List<Formation> findByDossierIdAndType(Long dossierId, String type);",
        "}",
      ]),
      ...gap(),
      para("La convention de nommage est : findBy + NomDuChamp + (And/Or + NomDuChamp)*. Spring lit le nom de la méthode et construit le SQL correspondant. C'est de la magie, mais une magie très bien documentée."),
      ...gap(),

      h2("3.6  FileStorageService — sauvegarder les fichiers uploadés"),
      ...gap(),
      codeBlock([
        "@Service",
        "public class FileStorageService {",
        "",
        "    @Value(\"${file.upload-dir:uploads}\")",
        "    // Lit la propriété file.upload-dir dans application.properties",
        "    // Si absent, utilise 'uploads' comme valeur par défaut",
        "    private String uploadDir;",
        "",
        "    public String storeFile(MultipartFile file) throws IOException {",
        "        // Créer le dossier physique si inexistant",
        "        new File(uploadDir).mkdirs();",
        "",
        "        // Générer un nom de fichier unique (UUID) pour éviter les conflits",
        "        // Ex: photo.jpg → 550e8400-e29b-41d4-a716-446655440000.jpg",
        "        String ext = file.getOriginalFilename()",
        "                         .substring(file.getOriginalFilename().lastIndexOf('.'));",
        "        String uniqueName = UUID.randomUUID().toString() + ext;",
        "",
        "        // Copier le contenu du fichier sur le disque",
        "        Path filePath = Paths.get(uploadDir, uniqueName);",
        "        Files.copy(file.getInputStream(), filePath);",
        "",
        "        return uniqueName;  // On sauvegarde ce nom en BDD, pas le chemin complet",
        "    }",
        "}",
      ]),
      ...gap(),
      pageBreak(),

      // ═══════════════════════════════════════
      // CHAPITRE 4 — LE FRONTEND REACT
      // ═══════════════════════════════════════
      h1("CHAPITRE 4 — LE FRONTEND REACT EN DÉTAIL"),
      ...gap(),

      h2("4.1  La navigation entre pages — App.js"),
      ...gap(),
      para("Ton application n'utilise pas React Router mais un système de pages maison avec un état 'page'. Voici comment ça marche :"),
      codeBlock([
        "// App.jsx ou App.js",
        "import { useState } from 'react';",
        "import HomeExcellence from './pages/HomeExcellence';",
        "import MesCandidaturesExcellence from './pages/MesCandidaturesExcellence';",
        "import Navbar from './components/Navbar';",
        "",
        "export default function App() {",
        "    const [page, setPage] = useState('home');",
        "    // 'page' est une variable d'état React",
        "    // useState('home') → valeur initiale = 'home'",
        "",
        "    return (",
        "        <>",
        "            <Navbar setPage={setPage} />",
        "            {page === 'home' && <HomeExcellence />}",
        "            {page === 'mes'  && <MesCandidaturesExcellence />}",
        "        </>",
        "    );",
        "}",
      ]),
      ...gap(),
      para("La Navbar reçoit setPage en propriété (prop) et l'appelle quand l'utilisateur clique sur un lien. Cela change la variable page, React re-rend le composant, et affiche la bonne page."),
      ...gap(),
      infoBox("🔄  Le cycle de vie d'un changement de page", [
        "1. L'utilisateur clique sur 'Mes candidatures' dans la Navbar",
        "2. La Navbar appelle setPage('mes')",
        "3. React détecte que l'état 'page' a changé",
        "4. React re-rend App.jsx",
        "5. La condition {page === 'mes' && ...} est maintenant vraie",
        "6. MesCandidaturesExcellence s'affiche à la place de HomeExcellence",
      ]),
      ...gap(),

      h2("4.2  useState — gérer l'état du formulaire"),
      ...gap(),
      para("useState est le crochet (hook) React qui permet à un composant de mémoriser des valeurs entre les re-rendus :"),
      codeBlock([
        "const [formData, setFormData] = useState({",
        "    nom: '', prenom: '', email: '', telephone: '',",
        "    // On initialise chaque champ à une chaîne vide",
        "    // formData = l'objet avec les valeurs actuelles",
        "    // setFormData = la fonction pour le modifier",
        "});",
        "",
        "// Pour modifier un champ, on ne fait PAS :",
        "// formData.nom = 'Dupont';  ← ❌ React ne détecte pas ce changement",
        "",
        "// On fait :",
        "const handleChange = (e) => {",
        "    const { name, value } = e.target;  // nom et valeur du champ modifié",
        "    setFormData(prev => ({",
        "        ...prev,          // copie tous les anciens champs",
        "        [name]: value     // écrase uniquement le champ modifié",
        "    }));",
        "};",
        "// [name] avec crochets = clé dynamique (nom du champ vient de name='' du TextField)",
      ]),
      ...gap(),

      h2("4.3  Téléphone chiffres uniquement — correction détaillée"),
      ...gap(),
      codeBlock([
        "const handlePhoneChange = (e) => {",
        "    // e.target.value = tout ce que l'utilisateur a tapé",
        "    // .replace(/\\D/g, '') = expression régulière",
        "    //   \\D = un caractère qui N'EST PAS un chiffre (D = non-Digit)",
        "    //   g  = mode global (remplace TOUTES les occurrences, pas juste la première)",
        "    //   '' = remplacer par rien = supprimer",
        "    const digits = e.target.value.replace(/\\D/g, '');",
        "    setFormData(prev => ({ ...prev, telephone: digits }));",
        "};",
        "",
        "// Sur le TextField :",
        "<TextField",
        "    onChange={handlePhoneChange}       // ← handler spécifique (pas handleChange)",
        "    inputProps={{ inputMode: 'numeric' }} // ← clavier numérique sur mobile",
        "    helperText='Chiffres uniquement'",
        "/>",
      ]),
      ...gap(),

      h2("4.4  Validation email avec @ — correction détaillée"),
      ...gap(),
      codeBlock([
        "// Validation à deux niveaux :",
        "",
        "// 1. Feedback visuel en temps réel (pendant la saisie)",
        "<TextField",
        "    error={formData.email !== '' && !formData.email.includes('@')}",
        "    // error=true → le champ devient rouge",
        "    // Condition : l'email est non-vide ET ne contient pas '@'",
        "",
        "    helperText={formData.email !== '' && !formData.email.includes('@')",
        "        ? \"L'email doit contenir '@'\"   // message d'erreur",
        "        : ''                              // message vide si OK",
        "    }",
        "/>",
        "",
        "// 2. Blocage au clic Suivant (dans validateStep)",
        "if (activeStep === 0) {",
        "    if (!formData.email.includes('@')) {",
        "        alert(\"L'adresse e-mail doit contenir le caractère '@'.\");",
        "        return false;  // empêche de passer à l'étape suivante",
        "    }",
        "}",
      ]),
      ...gap(),

      h2("4.5  Le Stepper — naviguer entre les étapes"),
      ...gap(),
      para("Le Stepper MUI affiche les étapes du formulaire. Il est piloté par la variable activeStep (0 = première étape, 5 = récapitulatif). L'affichage conditionnel est le cœur du multi-étapes :"),
      codeBlock([
        "const [activeStep, setActiveStep] = useState(0);",
        "// activeStep = numéro de l'étape actuelle (commence à 0)",
        "",
        "// Dans le JSX :",
        "{activeStep === 0 && <Box>...Étape Identité...</Box>}",
        "{activeStep === 1 && <Box>...Étape Identification...</Box>}",
        "{activeStep === 2 && <Box>...Étape Candidature...</Box>}",
        "// Le && est un 'court-circuit' : si la gauche est false, la droite n'est pas affichée",
        "",
        "// Bouton Suivant :",
        "const next = () => {",
        "    if (validateStep()) {   // valide d'abord",
        "        setActiveStep(prev => prev + 1);  // incrémente l'étape",
        "    }",
        "};",
        "",
        "// Bouton Retour :",
        "const back = () => setActiveStep(prev => prev - 1);",
        "",
        "// Bouton Modifier dans le récap (va à l'étape 0 SANS effacer) :",
        "<Button onClick={() => setActiveStep(0)}>Modifier</Button>",
        "// formData n'est PAS réinitialisé → les champs gardent leurs valeurs ✅",
      ]),
      ...gap(),

      h2("4.6  Fichiers obligatoires — validation étape Pièces jointes"),
      ...gap(),
      codeBlock([
        "// Dans validateStep(), quand activeStep === 4 :",
        "const required = [",
        "    { key: 'quittance',              label: 'Quittance de paiement' },",
        "    { key: 'ficheCandidatureSignee', label: 'Fiche de candidature signée' },",
        "    { key: 'fiche',                  label: 'Photocopie pièce d\\'identité' },",
        "    // ... autres fichiers obligatoires",
        "];",
        "",
        "// On filtre ceux qui ne sont pas uploadés :",
        "const missing = required.filter(r => !formData[r.key]);",
        "// !formData[r.key] = true si le fichier est null ou undefined",
        "",
        "if (missing.length > 0) {",
        "    alert('Fichiers manquants :\\n• ' + missing.map(m => m.label).join('\\n• '));",
        "    return false;  // bloque le passage à l'étape suivante",
        "}",
      ]),
      ...gap(),

      h2("4.7  Le composant FileUploadField — bouton + suppression"),
      ...gap(),
      codeBlock([
        "const FileUploadField = ({ name, label, required = false }) => (",
        "    <Box>",
        "        {formData[name] ? (",
        "            // CAS 1 : un fichier a été uploadé",
        "            <Box>",
        "                <Typography>✓ {formData[name].name}</Typography>",
        "                <IconButton onClick={() => removeFile(name)}>",
        "                    <Delete />",
        "                </IconButton>",
        "            </Box>",
        "        ) : (",
        "            // CAS 2 : pas encore de fichier",
        "            <Button component='label'>",
        "                📎 Choisir un fichier",
        "                <input",
        "                    type='file'",
        "                    hidden          // cacher l'input natif (moche)",
        "                    name={name}     // correspond au @RequestParam côté backend",
        "                    onChange={handleFile}",
        "                />",
        "            </Button>",
        "        )}",
        "    </Box>",
        ");",
        "",
        "// La fonction removeFile :",
        "const removeFile = (name) => {",
        "    setFormData(prev => ({ ...prev, [name]: null }));",
        "    // Met la valeur à null → le composant affiche le bouton upload",
        "};",
      ]),
      ...gap(),
      pageBreak(),

      // ═══════════════════════════════════════
      // CHAPITRE 5 — LA SOUMISSION DU FORMULAIRE
      // ═══════════════════════════════════════
      h1("CHAPITRE 5 — LA SOUMISSION : FRONTEND VERS BACKEND"),
      ...gap(),

      h2("5.1  FormData — envoyer texte ET fichiers en une requête"),
      ...gap(),
      para("JSON ne peut pas transporter des fichiers binaires. On utilise FormData qui crée une requête multipart/form-data (le même format qu'un formulaire HTML natif) :"),
      codeBlock([
        "const submitDossier = async () => {",
        "    const fd = new FormData();",
        "    // FormData est un objet natif du navigateur",
        "    // Il peut contenir des textes ET des fichiers",
        "",
        "    // Ajouter les champs texte :",
        "    fd.append('nom', formData.nom);",
        "    fd.append('email', formData.email);",
        "    // append(clé, valeur) = ajouter un champ",
        "    // La clé DOIT correspondre au @RequestParam du controller Java",
        "",
        "    // Ajouter un fichier :",
        "    if (formData.quittance) {",
        "        fd.append('quittance', formData.quittance);",
        "        // formData.quittance est un objet File (type navigateur)",
        "        // Axios sait automatiquement l'encoder en binaire",
        "    }",
        "",
        "    // Envoyer au backend :",
        "    const response = await API.post('/dossiers-complet', fd, {",
        "        headers: { 'Content-Type': 'multipart/form-data' }",
        "        // Sans ce header, Axios enverrait du JSON et le @RequestParam échouerait",
        "    });",
        "",
        "    const dossierId = response.data.id;       // récupérer l'ID du dossier créé",
        "    const candidatId = response.data.candidat?.id; // ? = accès sécurisé si null",
        "};",
      ]),
      ...gap(),

      h2("5.2  async/await — gérer les appels réseau"),
      ...gap(),
      para("Les appels réseau sont asynchrones : le code ne s'arrête pas pour attendre la réponse. async/await permet d'écrire du code asynchrone qui ressemble à du code synchrone :"),
      codeBlock([
        "// Sans async/await (difficile à lire) :",
        "API.post('/dossiers-complet', fd)",
        "    .then(response => {",
        "        API.post('/formations', formationData)",
        "            .then(r2 => { ... })",
        "            .catch(e => { ... })",
        "    })",
        "    .catch(e => { ... })",
        "",
        "// Avec async/await (lisible comme du code normal) :",
        "const submitDossier = async () => {",
        "    try {",
        "        const response = await API.post('/dossiers-complet', fd);",
        "        // 'await' = attendre que la requête se termine avant de continuer",
        "",
        "        const dossierId = response.data.id;  // maintenant on a l'ID",
        "",
        "        for (const formation of allFormations) {",
        "            await API.post('/formations', ffd);",
        "            // Les formations sont envoyées une par une dans l'ordre",
        "        }",
        "    } catch (e) {",
        "        // Si N'IMPORTE quelle await échoue, on arrive ici",
        "        alert('Erreur : ' + e.response?.data || e.message);",
        "    } finally {",
        "        setLoading(false);  // toujours exécuté, même en cas d'erreur",
        "    }",
        "};",
      ]),
      ...gap(),

      h2("5.3  La boucle d'envoi des formations — ordre des opérations"),
      ...gap(),
      para("Les formations (diplômes, certifications, expériences) sont envoyées APRÈS la création du dossier car elles ont besoin de l'ID du dossier :"),
      codeBlock([
        "// 1. On regroupe toutes les formations en un seul tableau",
        "const allFormations = [",
        "    ...formData.diplomes.map(f => ({ ...f, type: 'Diplôme' })),",
        "    // ...spread = étaler les éléments du tableau dans le nouveau tableau",
        "    // .map() = transformer chaque élément (ajouter le champ 'type')",
        "    ...formData.certifications.map(f => ({ ...f, type: 'Certification' })),",
        "    ...formData.experiences.map(f => ({ ...f, type: 'Expérience' })),",
        "];",
        "",
        "// 2. Pour chaque formation, créer un FormData et l'envoyer",
        "for (const formation of allFormations) {",
        "    const ffd = new FormData();",
        "    ffd.append('dossierId', dossierId);   // lier au dossier parent",
        "    ffd.append('candidatId', candidatId); // pour renseigner candidat_id en BDD",
        "    ffd.append('type', formation.type);",
        "    ffd.append('intitule', formation.intitule);",
        "    if (formation.details) {",
        "        ffd.append('details', formation.details);",
        "        ffd.append('description', formation.details); // alias",
        "    }",
        "    if (formation.fichier) ffd.append('fichier', formation.fichier);",
        "",
        "    await API.post('/formations', ffd, {",
        "        headers: { 'Content-Type': 'multipart/form-data' }",
        "    });",
        "}",
      ]),
      ...gap(),
      pageBreak(),

      // ═══════════════════════════════════════
      // CHAPITRE 6 — MES CANDIDATURES ET PAIEMENT
      // ═══════════════════════════════════════
      h1("CHAPITRE 6 — MES CANDIDATURES ET LE PAIEMENT"),
      ...gap(),

      h2("6.1  useEffect — charger les données au démarrage"),
      ...gap(),
      codeBlock([
        "const [dossiers, setDossiers] = useState([]);",
        "",
        "useEffect(() => {",
        "    fetchDossiers();",
        "    // useEffect avec [] = s'exécute UNE SEULE FOIS au montage du composant",
        "    // Équivalent de 'componentDidMount' dans les classes React",
        "}, []); // ← le tableau vide est crucial : sans lui, ça boucle indéfiniment",
        "",
        "const fetchDossiers = async () => {",
        "    try {",
        "        const res = await API.get('/dossiers');",
        "        // GET http://localhost:8080/api/dossiers",
        "        // → Spring Boot appelle dossierRepository.findAll()",
        "        // → retourne tous les dossiers en JSON",
        "        setDossiers(res.data);",
        "    } catch (e) {",
        "        console.error(e);",
        "    } finally {",
        "        setLoading(false);",
        "    }",
        "};",
      ]),
      ...gap(),

      h2("6.2  Correction du double bouton Payer"),
      ...gap(),
      para("L'ancien code avait deux conditions qui se chevauchaient et affichaient deux boutons Payer pour un dossier BROUILLON :"),
      codeBlock([
        "// ❌ AVANT — deux conditions, deux boutons pour statut BROUILLON",
        "{d.statut === 'BROUILLON' && !d.paiementEffectue && (",
        "    <Button>Payer</Button>",
        ")}",
        "{(d.statut === 'SOUMIS' || d.statut === 'BROUILLON') && !d.paiementEffectue && (",
        "    <Button>Payer</Button>  ← affiché 2 fois quand BROUILLON",
        ")}",
      ]),
      ...gap(),
      codeBlock([
        "// ✅ APRÈS — une seule variable booléenne, un seul bouton",
        "const peutPayer = !d.paiementEffectue &&",
        "                  (d.statut === 'SOUMIS' || d.statut === 'BROUILLON');",
        "// Calculé une fois, réutilisé",
        "",
        "{peutPayer && (",
        "    <Button onClick={() => ouvrirPaiement(d.id)}>Payer</Button>",
        ")}",
        "// Un seul bouton, toujours ✅",
      ]),
      ...gap(),

      h2("6.3  Le dialogue de paiement — remplacer prompt()"),
      ...gap(),
      para("L'ancien code utilisait prompt() (une boîte de dialogue native du navigateur, très basique et impossible à styliser). Le nouveau code utilise un Dialog MUI qui s'intègre dans l'interface :"),
      codeBlock([
        "const [openPaiementDialog, setOpenPaiementDialog] = useState(false);",
        "const [selectedDossierId, setSelectedDossierId] = useState(null);",
        "const [methodePaiement, setMethodePaiement] = useState('');",
        "const [numeroPaiement, setNumeroPaiement] = useState('');",
        "",
        "// Ouvrir le dialogue sans faire le paiement tout de suite",
        "const ouvrirPaiement = (id) => {",
        "    setSelectedDossierId(id);  // mémoriser quel dossier on paie",
        "    setOpenPaiementDialog(true);",
        "};",
        "",
        "// Confirmer le paiement quand l'utilisateur clique 'Confirmer'",
        "const confirmerPaiement = async () => {",
        "    if (!methodePaiement) { alert('Choisissez une méthode'); return; }",
        "    if (!numeroPaiement)  { alert('Saisissez votre numéro'); return; }",
        "",
        "    // 1. Initier le paiement (génère une référence)",
        "    const initResponse = await API.post('/paiement/initier/' + selectedDossierId);",
        "    const { reference } = initResponse.data;",
        "",
        "    // 2. Simuler le délai réseau du prestataire de paiement",
        "    await new Promise(resolve => setTimeout(resolve, 1500));",
        "",
        "    // 3. Confirmer avec tous les détails",
        "    await API.post('/paiement/confirmer/' + selectedDossierId, null, {",
        "        params: { reference, methodePaiement, numeroPaiement }",
        "    });",
        "};",
      ]),
      ...gap(),
      pageBreak(),

      // ═══════════════════════════════════════
      // CHAPITRE 7 — LE DIALOG PUBLICATIONS
      // ═══════════════════════════════════════
      h1("CHAPITRE 7 — FONCTIONNALITÉS AVANCÉES"),
      ...gap(),

      h2("7.1  Le popup Publications — liste dynamique dans un Dialog"),
      ...gap(),
      para("La liste des publications est gérée avec un état séparé (pas dans formData) car c'est un tableau d'objets qui ne correspond pas à un simple champ de formulaire :"),
      codeBlock([
        "// État pour les publications (tableau d'objets)",
        "const [publications, setPublications] = useState([]);",
        "// [{libelle: '...', url: '...', annee: '...', id: 12345}, ...]",
        "",
        "// État pour le formulaire d'ajout (une publication à la fois)",
        "const [currentPublication, setCurrentPublication] = useState({",
        "    libelle: '', url: '', annee: ''",
        "});",
        "",
        "const addPublication = () => {",
        "    if (!currentPublication.libelle) { alert('Libellé requis'); return; }",
        "",
        "    setPublications(prev => [",
        "        ...prev,   // garder les publications existantes",
        "        { ...currentPublication, id: Date.now() }  // ajouter la nouvelle",
        "        // Date.now() = timestamp en ms = identifiant unique simple",
        "    ]);",
        "",
        "    // Vider le formulaire d'ajout",
        "    setCurrentPublication({ libelle: '', url: '', annee: '' });",
        "};",
        "",
        "const removePublication = (id) => {",
        "    setPublications(prev => prev.filter(p => p.id !== id));",
        "    // filter() retourne un nouveau tableau sans l'élément supprimé",
        "    // p.id !== id = garder tout sauf celui avec cet id",
        "};",
      ]),
      ...gap(),
      para("Lors de la soumission, les publications sont sérialisées en JSON et ajoutées au FormData :"),
      codeBlock([
        "if (publications.length > 0) {",
        "    fd.append('publications', JSON.stringify(publications));",
        "    // JSON.stringify transforme le tableau JavaScript en chaîne de caractères",
        "    // Ex: '[{\"libelle\":\"Mon article\",\"url\":\"https://...\",\"annee\":\"2024\"}]'",
        "    // Spring Boot le reçoit comme une String et le stocke dans la colonne TEXT",
        "}",
      ]),
      ...gap(),

      h2("7.2  Le composant réutilisable FileUploadField"),
      ...gap(),
      para("Plutôt que de copier-coller le même code d'upload 10 fois, on crée un composant local (une fonction dans le composant parent) qui accepte des props :"),
      codeBlock([
        "// Définition du composant (dans StepFormExcellence, avant le return)",
        "const FileUploadField = ({ name, label, required = false }) => (",
        "    // { name, label, required } = déstructuration des props",
        "    // required = false  → valeur par défaut si prop non fournie",
        "    <Box sx={{",
        "        border: `2px dashed ${formData[name] ? '#28a745' : required ? '#dc3545' : '#d0d0d0'}`,",
        "        // Vert si fichier uploadé, rouge si requis et manquant, gris sinon",
        "        // formData[name] → accès dynamique par nom de champ",
        "    }}>",
        "        ...",
        "    </Box>",
        ");",
        "",
        "// Utilisation (propre et lisible) :",
        "<FileUploadField name='quittance'   label='Quittance de paiement'  required />",
        "<FileUploadField name='cv'          label='CV (2 pages max)'       required />",
        "<FileUploadField name='certificat'  label='Certificat de résidence'        />",
        "// 'required' seul = required={true}",
      ]),
      ...gap(),

      h2("7.3  La gestion des formations (Diplômes/Certifications/Expériences)"),
      ...gap(),
      para("Les formations utilisent le même pattern : un état tableau + un dialog pour ajouter + un bouton pour supprimer :"),
      codeBlock([
        "// Dans formData (pas séparé) :",
        "const [formData, setFormData] = useState({",
        "    ...",
        "    diplomes: [],       // tableau de {intitule, lieu, dateDebut, dateFin, details}",
        "    certifications: [], // même structure",
        "    experiences: [],    // même structure",
        "});",
        "",
        "// Ajouter une formation (générique, marche pour les 3 types) :",
        "const addFormation = () => {",
        "    const key = formationType === 'diplome' ? 'diplomes'",
        "              : formationType === 'certification' ? 'certifications'",
        "              : 'experiences';",
        "    // L'opérateur ternaire imbriqué choisit le bon tableau",
        "",
        "    setFormData(prev => ({",
        "        ...prev,",
        "        [key]: [...prev[key], { ...currentFormation, id: Date.now() }]",
        "        // [key] = nom dynamique du tableau",
        "        // [...prev[key], nouvel_element] = tableau existant + nouvel élément",
        "    }));",
        "};",
      ]),
      ...gap(),
      pageBreak(),

      // ═══════════════════════════════════════
      // CHAPITRE 8 — SCHÉMA COMPLET
      // ═══════════════════════════════════════
      h1("CHAPITRE 8 — SCHÉMA COMPLET DE LA BASE DE DONNÉES"),
      ...gap(),
      para("Voici toutes les tables générées par Hibernate à partir des entités Java :"),
      ...gap(),

      h2("8.1  Table candidat"),
      schemaTable(
        ["Colonne", "Type SQL", "Source Java", "Obligatoire"],
        [
          ["id", "BIGINT (PK, auto)", "@Id @GeneratedValue", "Oui"],
          ["nom", "VARCHAR(255)", "private String nom", "Oui"],
          ["prenom", "VARCHAR(255)", "private String prenom", "Oui"],
          ["sexe", "VARCHAR(255)", "private String sexe", "Non"],
          ["date_naissance", "DATE", "private LocalDate dateNaissance", "Non"],
          ["nationalite", "VARCHAR(255)", "private String nationalite", "Non"],
          ["email", "VARCHAR(255)", "private String email", "Oui"],
          ["telephone", "VARCHAR(255)", "private String telephone", "Non"],
          ["adresse", "VARCHAR(255)", "private String adresse", "Non"],
          ["type_piece", "VARCHAR(255)", "private String typePiece", "Oui"],
          ["numero_piece", "VARCHAR(255)", "private String numeroPiece", "Oui"],
          ["date_expiration", "VARCHAR(255)", "private String dateExpiration", "Non"],
        ]
      ),
      ...gap(),

      h2("8.2  Table dossier"),
      schemaTable(
        ["Colonne", "Type SQL", "Remarque"],
        [
          ["id", "BIGINT (PK)", "Auto-incrémenté"],
          ["candidat_id", "BIGINT (FK)", "→ candidat.id (cascade ALL)"],
          ["type_candidature", "VARCHAR(255)", "Individuelle / Equipe"],
          ["domaine", "VARCHAR(255)", "8 domaines possibles"],
          ["volet", "VARCHAR(255)", "5 volets possibles"],
          ["titre_oeuvre", "VARCHAR(255)", "Titre de l'œuvre"],
          ["date_publication", "DATE", "Date au format ISO"],
          ["resume", "VARCHAR(3000)", "500 mots maximum"],
          ["lettre_motivation", "VARCHAR(5000)", "Texte libre"],
          ["publications", "TEXT", "JSON stringifié"],
          ["fiche_identite", "VARCHAR(255)", "Chemin fichier uploadé"],
          ["fiche_candidature_signee", "VARCHAR(255)", "Chemin fichier uploadé"],
          ["quittance", "VARCHAR(255)", "Chemin fichier uploadé"],
          ["certificat_residence", "VARCHAR(255)", "Chemin fichier uploadé"],
          ["formulaire_ministre", "VARCHAR(255)", "Chemin fichier uploadé"],
          ["lettre_soutien", "VARCHAR(255)", "Chemin fichier uploadé"],
          ["lettre_reco", "VARCHAR(255)", "Chemin fichier uploadé"],
          ["cv", "VARCHAR(255)", "Chemin fichier uploadé"],
          ["photo", "VARCHAR(255)", "Chemin fichier uploadé"],
          ["attestation_participation", "VARCHAR(255)", "Chemin fichier uploadé"],
          ["statut", "VARCHAR(255)", "BROUILLON / SOUMIS / PAYE / ..."],
          ["paiement_effectue", "BOOLEAN", "false par défaut"],
          ["reference_transaction", "VARCHAR(255)", "Référence du paiement"],
          ["date_depot", "DATE", "Renseignée à la soumission"],
        ]
      ),
      ...gap(),

      h2("8.3  Table formation"),
      schemaTable(
        ["Colonne", "Type SQL", "Remarque"],
        [
          ["id", "BIGINT (PK)", "Auto-incrémenté"],
          ["dossier_id", "BIGINT (FK)", "→ dossier.id  |  NOT NULL"],
          ["candidat_id", "BIGINT (FK)", "→ candidat.id  |  CORRIGÉ (était NULL)"],
          ["type", "VARCHAR(255)", "Diplôme / Certification / Expérience"],
          ["intitule", "VARCHAR(255)", "Titre de la formation"],
          ["date_debut", "DATE", "Optionnel"],
          ["date_fin", "DATE", "Optionnel"],
          ["lieu", "VARCHAR(255)", "Optionnel"],
          ["details", "VARCHAR(2000)", "Anciennement null — CORRIGÉ"],
          ["fichier", "VARCHAR(255)", "Chemin du justificatif uploadé"],
        ]
      ),
      ...gap(),
      pageBreak(),

      // ═══════════════════════════════════════
      // CHAPITRE 9 — RÉCAPITULATIF DES ERREURS
      // ═══════════════════════════════════════
      h1("CHAPITRE 9 — RÉCAPITULATIF DE TOUTES LES CORRECTIONS"),
      ...gap(),
      schemaTable(
        ["Bug / Demande", "Cause", "Correction appliquée"],
        [
          ["candidat_id NULL en BDD", "Formation n'avait pas de relation @ManyToOne vers Candidat", "Ajout de @ManyToOne Candidat dans Formation.java + FormationService assigne le candidat via dossier.getCandidat()"],
          ["details/description NULL en BDD", "Controller lisait @RequestBody JSON mais frontend envoyait multipart", "Controller migré vers @RequestParam; Service accepte 'details' ET 'description'"],
          ["Double bouton Payer", "Deux conditions if redondantes dans MesCandidatures", "Fusionné en un seul booléen peutPayer"],
          ["Étape Type de Prix supprimée", "Demande métier", "Retirée du stepper; typePrix retiré de Dossier.java"],
          ["Paiement déplacé", "Demande métier", "Étape 8 supprimée du formulaire; Dialog de paiement créé dans MesCandidatures"],
          ["Timbre remplacé", "Demande métier", "Remplacé par 'Fiche de candidature signée' (ficheCandidatureSignee)"],
          ["Lettre de motivation → Formulaire Ministre", "Demande métier", "Champ renommé formulaireMinistre dans modèle et frontend"],
          ["2 photos → 1 photo", "Demande métier", "Label et champ changé de 'photos' à 'photo'"],
          ["Attestation communication → participation", "Demande métier", "Champ renommé attestationParticipation"],
          ["Email sans @", "Pas de validation", "Validation en temps réel (erreur rouge) + blocage au clic Suivant"],
          ["Téléphone avec lettres", "Pas de filtre", "handlePhoneChange avec replace(/\\D/g, '') "],
          ["Fichiers requis non bloquants", "Pas de validation", "validateStep() sur étape 4 vérifie les 8 fichiers obligatoires"],
          ["Bouton supprimer fichier absent", "Non implémenté", "Composant FileUploadField avec IconButton Delete"],
          ["Modifier effaçait les données", "setFormData({}) dans le handler", "setActiveStep(0) sans toucher à formData"],
          ["Publications sans popup", "Champ texte simple", "Dialog dédié avec Libellé, URL, Année + liste dynamique"],
          ["Récap incomplet", "Champs manquants", "Récap complet : identité, pièce, candidature, documents, formations, pièces jointes, publications"],
        ]
      ),
      ...gap(),
      pageBreak(),

      // ═══════════════════════════════════════
      // CHAPITRE 10 — CONSEILS POUR ALLER PLUS LOIN
      // ═══════════════════════════════════════
      h1("CHAPITRE 10 — CONSEILS POUR ALLER PLUS LOIN"),
      ...gap(),

      h2("10.1  Sécuriser l'application"),
      ...gap(),
      bullet("Ajouter Spring Security pour l'authentification (login/mot de passe ou JWT)"),
      bullet("Valider les données côté backend avec @Valid et @NotNull (ne pas faire confiance au frontend seul)"),
      bullet("Limiter les types de fichiers acceptés : vérifier le type MIME côté backend, pas juste côté frontend"),
      bullet("Servir les fichiers uploadés via un endpoint sécurisé, pas en accès direct"),
      ...gap(),

      h2("10.2  Améliorer l'expérience utilisateur"),
      ...gap(),
      bullet("Remplacer alert() par des Snackbar MUI (notifications élégantes non bloquantes)"),
      bullet("Ajouter une barre de progression lors de l'upload de fichiers volumineux"),
      bullet("Sauvegarder le formulaire en localStorage pour ne pas perdre les données si la page se rafraîchit"),
      bullet("Ajouter React Router pour avoir de vraies URLs (/home, /mes-candidatures) avec bouton retour du navigateur"),
      ...gap(),

      h2("10.3  Robustifier le backend"),
      ...gap(),
      bullet("Créer une classe GlobalExceptionHandler avec @ControllerAdvice pour uniformiser les réponses d'erreur"),
      bullet("Ajouter des @Valid sur les @RequestParam obligatoires avec des messages d'erreur clairs"),
      bullet("Utiliser des DTOs de réponse (ne pas retourner les entités JPA directement en JSON)"),
      bullet("Ajouter des logs (SLF4J/Logback) pour tracer les actions importantes"),
      ...gap(),

      h2("10.4  Glossaire des termes clés"),
      ...gap(),
      schemaTable(
        ["Terme", "Définition simple"],
        [
          ["useState", "Hook React pour mémoriser une valeur qui déclenche un re-rendu quand elle change"],
          ["useEffect", "Hook React pour exécuter du code après le rendu (ex: charger des données)"],
          ["async/await", "Syntaxe pour attendre la fin d'une opération longue (requête réseau) sans bloquer l'interface"],
          ["FormData", "Objet navigateur pour envoyer des fichiers et du texte dans une même requête HTTP"],
          ["multipart/form-data", "Format HTTP permettant d'envoyer des fichiers binaires avec des champs texte"],
          ["@Entity", "Annotation Java qui dit à Hibernate : 'cette classe = une table en BDD'"],
          ["@ManyToOne", "Relation JPA : plusieurs enregistrements pointent vers un seul (ex: plusieurs Formation pour un Candidat)"],
          ["@RequestParam", "Annotation Spring pour lire un champ d'un formulaire multipart"],
          ["@RequestBody", "Annotation Spring pour lire du JSON dans le corps d'une requête"],
          ["cascade = ALL", "Si l'entité parente est sauvegardée/supprimée, l'enfant l'est aussi automatiquement"],
          ["CORS", "Politique de sécurité du navigateur qui bloque les requêtes entre origines différentes"],
          ["ddl-auto", "Contrôle si Hibernate crée/modifie/supprime les tables au démarrage"],
          ["ResponseEntity", "Classe Spring pour contrôler précisément le code HTTP et le corps de la réponse"],
          ["UUID", "Identifiant unique universel (ex: 550e8400-e29b-41d4-a716-446655440000) utilisé pour nommer les fichiers"],
        ]
      ),
      ...gap(),

      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 600, after: 200 },
        shading: { fill: GREEN, type: ShadingType.CLEAR },
        children: [new TextRun({ text: "🎓  Tu es maintenant équipé pour comprendre et faire évoluer ton application comme un pro.", size: 24, bold: true, color: WHITE, font: "Arial" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "Bonne continuation dans ton projet Prix d'Excellence ! 🇧🇫", size: 22, italics: true, color: GOLD, font: "Arial" })]
      }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("/mnt/user-data/outputs/Guide_Pedagogique_Excellence.docx", buffer);
  console.log("✅ Document créé avec succès !");
}).catch(err => {
  console.error("❌ Erreur:", err);
  process.exit(1);
});