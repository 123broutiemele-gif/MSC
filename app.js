/* Mon Sage Compagnon — Plateforme complète du débutant au professionnel de santé */

let supabaseClient = null;
const visitedModules = new Set();
const completedPracticeKeys = new Set();
let availableAssessments = [];
let currentAssessmentId = null;

/* ==========================================================================
   1. GÉNÉRATEUR DE BANQUE D'EXERCICES CORRIGÉS (50+ QUESTIONS PAR LEÇON)
   ========================================================================== */

function buildLessonExercises(prefix, topicTitle, items, targetCount = 50) {
  const list = [];
  const totalItems = items.length;

  for (let i = 0; i < targetCount; i++) {
    const base = items[i % totalItems];
    const cycle = Math.floor(i / totalItems) + 1;
    const questionText =
      cycle === 1
        ? base.q
        : `${base.q} (Série ${cycle} — ${topicTitle})`;

    list.push({
      id: `${prefix}-q${i + 1}`,
      question: questionText,
      options: base.options,
      answer: base.answer,
      explanation: `${base.exp} [Question ${i + 1}/${targetCount} — ${topicTitle}]`
    });
  }

  return list;
}

const CURRICULUM_DATA = [
  {
    id: "filiere-ide",
    track: "Filière IDE (Soins Infirmiers)",
    badge: "Soins généraux & clinique",
    title: "Soins infirmiers : des bases aux soins critiques",
    summary:
      "Constantes vitales, hygiène des mains, sécurité médicamenteuse, surveillance clinique, urgences ABCDE et transmissions.",
    levels: {
      debutant: {
        label: "Niveau 1 • Débutant (Constantes vitales & hygiène de base)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> maîtriser les valeurs usuelles de base chez l'adulte au repos, le seuil de fièvre et le rôle de l'hygiène des mains.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Fréquence cardiaque / pouls (adulte au repos) :</strong> plage normale de <strong>60 à 100 battements/min</strong>.</li>
            <li><strong>Température corporelle :</strong> normale autour de <strong>36,5 °C à 37,5 °C</strong> ; fièvre à partir de <strong>38,0 °C</strong>.</li>
            <li><strong>Fréquence respiratoire (adulte au repos) :</strong> plage usuelle de <strong>12 à 20 cycles/min</strong>.</li>
            <li><strong>Hygiène des mains :</strong> geste fondamental pour prévenir la transmission des infections associées aux soins.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "ide-deb",
          "Constantes vitales & hygiène de base",
          [
            {
              q: "Quelle est la plage habituelle d'une fréquence cardiaque normale chez un adulte au repos ?",
              options: ["40 à 55 battements/min", "60 à 100 battements/min", "120 à 150 battements/min"],
              answer: "60 à 100 battements/min",
              exp: "La leçon indique que la fréquence cardiaque normale chez l'adulte au repos se situe entre 60 et 100 battements/min."
            },
            {
              q: "À partir de quelle température parle-t-on classiquement de fièvre ?",
              options: ["37,0 °C", "37,5 °C", "38,0 °C"],
              answer: "38,0 °C",
              exp: "La température normale est autour de 36,5 °C à 37,5 °C ; on parle de fièvre à partir de 38,0 °C."
            },
            {
              q: "Quelle est la plage usuelle de la fréquence respiratoire chez l'adulte au repos ?",
              options: ["6 à 10 cycles/min", "12 à 20 cycles/min", "28 à 36 cycles/min"],
              answer: "12 à 20 cycles/min",
              exp: "La fréquence respiratoire habituelle d'un adulte au repos est de 12 à 20 cycles/min."
            },
            {
              q: "Quel est le rôle essentiel de l'hygiène des mains dans les soins ?",
              options: [
                "Prévenir la transmission des infections associées aux soins",
                "Remplacer la surveillance des constantes vitales",
                "Éviter toute observation clinique"
              ],
              answer: "Prévenir la transmission des infections associées aux soins",
              exp: "L'hygiène des mains est le geste de base indispensable pour limiter la transmission des infections liées aux soins."
            },
            {
              q: "Quelle zone correspond à la température corporelle normale décrite dans la leçon ?",
              options: ["Autour de 36,5 °C à 37,5 °C", "Toujours supérieure à 39,0 °C", "Inférieure à 34,0 °C"],
              answer: "Autour de 36,5 °C à 37,5 °C",
              exp: "La leçon rappelle que la température corporelle normale se situe autour de 36,5 °C à 37,5 °C."
            }
          ],
          50
        )
      },
      intermediaire: {
        label: "Niveau 2 • Intermédiaire (Surveillance des soins & sécurité)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> repérer les signes locaux anormaux lors d'une surveillance et sécuriser l'administration des soins et traitements.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Signes d'alerte locale :</strong> rougeur, chaleur locale ou douleur au niveau d'une zone ou voie surveillée doivent être évalués et signalés sans attendre.</li>
            <li><strong>Sécurité du traitement :</strong> vérifier systématiquement l'identité du patient, la prescription, la dose, la voie et l'heure avant administration.</li>
            <li><strong>Suivi hydrique :</strong> surveiller l'hydratation, la diurèse et les apports/pertes selon la prescription.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "ide-int",
          "Surveillance des soins & sécurité",
          [
            {
              q: "Que doit faire évoquer l'apparition d'une rougeur, d'une chaleur locale et d'une douleur lors de la surveillance d'un soin ?",
              options: [
                "Un signe d'alerte locale à évaluer et signaler sans attendre",
                "Une évolution toujours anodine sans surveillance particulière",
                "La suppression des contrôles suivants"
              ],
              answer: "Un signe d'alerte locale à évaluer et signaler sans attendre",
              exp: "Rougeur, chaleur locale et douleur sont des signes d'alerte locale qu'il faut évaluer et signaler rapidement."
            },
            {
              q: "Quels éléments faut-il vérifier systématiquement avant d'administrer un traitement ?",
              options: [
                "L'identité du patient, la prescription, la dose, la voie et l'heure",
                "Uniquement l'heure du soin",
                "Seulement l'avis d'un autre patient"
              ],
              answer: "L'identité du patient, la prescription, la dose, la voie et l'heure",
              exp: "La sécurisation du traitement exige de vérifier l'identité du patient, la prescription, la dose, la voie et l'heure."
            },
            {
              q: "Quel suivi hydrique est mentionné dans la leçon ?",
              options: [
                "Surveiller l'hydratation, la diurèse et les apports/pertes selon la prescription",
                "Ignorer la diurèse et les apports",
                "Interdire toute surveillance des entrées et sorties"
              ],
              answer: "Surveiller l'hydratation, la diurèse et les apports/pertes selon la prescription",
              exp: "La leçon souligne l'importance de surveiller l'hydratation, la diurèse et les apports/pertes selon la prescription."
            },
            {
              q: "Pourquoi contrôle-t-on l'identité du patient et la prescription avant chaque administration ?",
              options: [
                "Pour sécuriser l'administration du traitement et éviter les erreurs",
                "Uniquement pour remplir un registre administratif",
                "Parce que cela dispense de vérifier la dose"
              ],
              answer: "Pour sécuriser l'administration du traitement et éviter les erreurs",
              exp: "Le contrôle systématique de l'identité, de la prescription, de la dose, de la voie et de l'heure sécurise le soin."
            },
            {
              q: "Quelle attitude adopter si une douleur ou une chaleur locale apparaît sur un site surveillé ?",
              options: [
                "Évaluer la zone et signaler sans attendre",
                "Attendre plusieurs jours sans rien noter",
                "Masquer le signe sans alerter"
              ],
              answer: "Évaluer la zone et signaler sans attendre",
              exp: "Tout signe d'alerte locale (rougeur, chaleur, douleur) doit être évalué et signalé sans attendre."
            }
          ],
          50
        )
      },
      professionnel: {
        label: "Niveau 3 • Professionnel (Urgences ABCDE & transmissions)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> prioriser face à une détresse aiguë et formuler des transmissions cliniques fiables.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Détresse respiratoire aiguë :</strong> sécuriser les voies aériennes, assurer l'oxygénation selon protocole, contrôler les constantes et alerter rapidement.</li>
            <li><strong>Transmissions soignantes :</strong> relater avec précision les faits observés, les constantes chiffrées, l'évolution et les actions réalisées.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "ide-pro",
          "Urgences ABCDE & transmissions",
          [
            {
              q: "Quelle est la conduite prioritaire face à une détresse respiratoire aiguë ?",
              options: [
                "Sécuriser les voies aériennes, oxygéner selon protocole, contrôler les constantes et alerter rapidement",
                "Attendre la fin de la garde sans mesurer les constantes",
                "Ne rien faire si le patient est conscient"
              ],
              answer: "Sécuriser les voies aériennes, oxygéner selon protocole, contrôler les constantes et alerter rapidement",
              exp: "Face à une détresse respiratoire aiguë, il faut sécuriser les voies aériennes, oxygéner selon protocole, contrôler les constantes et alerter vite."
            },
            {
              q: "Que doivent contenir des transmissions professionnelles rigoureuses ?",
              options: [
                "Les faits observés, les constantes chiffrées, l'évolution et les actions réalisées",
                "Uniquement des impressions générales sans chiffres",
                "Seulement la date du jour"
              ],
              answer: "Les faits observés, les constantes chiffrées, l'évolution et les actions réalisées",
              exp: "Des transmissions fiables réunissent les faits observés, les constantes chiffrées, l'évolution et les actions réalisées."
            },
            {
              q: "Pourquoi les constantes chiffrées sont-elles importantes dans les transmissions ?",
              options: [
                "Elles permettent d'objectiver l'état clinique et son évolution",
                "Elles n'ont aucune utilité en suivi clinique",
                "Elles remplacent l'observation des faits"
              ],
              answer: "Elles permettent d'objectiver l'état clinique et son évolution",
              exp: "Les constantes chiffrées complètent les faits observés et les actions réalisées pour objectiver l'évolution."
            },
            {
              q: "En situation d'urgence respiratoire, quel lien existe entre l'oxygénation et l'alerte ?",
              options: [
                "L'oxygénation selon protocole et le contrôle des constantes s'accompagnent d'une alerte rapide",
                "Il faut retarder l'alerte jusqu'à la fin de la journée",
                "Il ne faut pas contrôler les constantes"
              ],
              answer: "L'oxygénation selon protocole et le contrôle des constantes s'accompagnent d'une alerte rapide",
              exp: "La leçon associe sécurisation des voies aériennes, oxygénation selon protocole, contrôle des constantes et alerte rapide."
            },
            {
              q: "Quel élément permet de vérifier ce qui a déjà été fait auprès du patient ?",
              options: [
                "La mention précise des actions réalisées dans les transmissions",
                "L'absence de trace écrite",
                "Une supposition"
              ],
              answer: "La mention précise des actions réalisées dans les transmissions",
              exp: "Noter clairement les actions réalisées assure la continuité et la sécurité de la prise en charge."
            }
          ],
          50
        )
      }
    }
  },
  {
    id: "filiere-sfm",
    track: "Filière Sage-Femme (SFM)",
    badge: "Santé maternelle & néonatale",
    title: "Maïeutique : grossesse, accouchement et post-partum",
    summary:
      "Suivi prénatal (CPN), signes de danger obstétricaux, surveillance du travail, post-partum immédiat, soins du nouveau-né et urgences.",
    levels: {
      debutant: {
        label: "Niveau 1 • Débutant (CPN & signes d'alerte de grossesse)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> comprendre le rôle des consultations prénatales (CPN) et reconnaître les signes d'alerte pendant la grossesse.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Consultations prénatales (CPN) :</strong> assurent le suivi régulier de la mère et du fœtus, la prévention et la préparation de l'accouchement.</li>
            <li><strong>Signes d'alerte de grossesse :</strong> saignements vaginaux, céphalées intenses ou troubles visuels, œdèmes importants, fièvre ou baisse des mouvements fœtaux imposent une consultation rapide.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "sfm-deb",
          "CPN & signes d'alerte de grossesse",
          [
            {
              q: "Parmi ces situations pendant la grossesse, laquelle constitue un signe d'alerte nécessitant une consultation rapide ?",
              options: [
                "Des saignements vaginaux ou des céphalées intenses avec troubles visuels",
                "Une légère fatigue après une journée chargée",
                "Une envie d'uriner un peu plus fréquente"
              ],
              answer: "Des saignements vaginaux ou des céphalées intenses avec troubles visuels",
              exp: "Les saignements vaginaux et les céphalées intenses ou troubles visuels font partie des signes d'alerte de grossesse."
            },
            {
              q: "Quel est l'intérêt principal des consultations prénatales (CPN) ?",
              options: [
                "Assurer le suivi régulier de la mère et du fœtus, la prévention et la préparation de l'accouchement",
                "Remplacer tout suivi médical jusqu'à l'accouchement",
                "Uniquement peser la patiente une seule fois"
              ],
              answer: "Assurer le suivi régulier de la mère et du fœtus, la prévention et la préparation de l'accouchement",
              exp: "Les CPN permettent le suivi régulier de la mère et du fœtus, la prévention et la préparation à l'accouchement."
            },
            {
              q: "Quel autre signe d'alerte de grossesse est mentionné dans la leçon ?",
              options: [
                "Des œdèmes importants, de la fièvre ou une baisse des mouvements fœtaux",
                "Le simple fait de préparer la valise de maternité",
                "Un appétit régulier"
              ],
              answer: "Des œdèmes importants, de la fièvre ou une baisse des mouvements fœtaux",
              exp: "La leçon cite les œdèmes importants, la fièvre et la baisse des mouvements fœtaux parmi les signes nécessitant une consultation rapide."
            },
            {
              q: "À quoi sert la préparation de l'accouchement lors des CPN ?",
              options: [
                "À anticiper et organiser sereinement l'accouchement dans le cadre du suivi prénatal",
                "À supprimer les examens de suivi",
                "À ignorer les signes d'alerte"
              ],
              answer: "À anticiper et organiser sereinement l'accouchement dans le cadre du suivi prénatal",
              exp: "La CPN associe suivi materno-fœtal, prévention et préparation à l'accouchement."
            },
            {
              q: "Que doit faire une femme enceinte présentant de la fièvre ou une baisse des mouvements fœtaux ?",
              options: [
                "Consulter rapidement pour évaluation",
                "Attendre le prochain trimestre sans avis",
                "Négliger le symptôme"
              ],
              answer: "Consulter rapidement pour évaluation",
              exp: "La leçon indique que ces signes d'alerte imposent une consultation rapide."
            }
          ],
          50
        )
      },
      intermediaire: {
        label: "Niveau 2 • Intermédiaire (Travail, post-partum & nouveau-né)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> suivre l'évolution du travail, surveiller le post-partum immédiat et appliquer les soins essentiels au nouveau-né.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Surveillance du travail :</strong> observer les contractions utérines, les bruits du cœur fœtal, la progression du travail et l'état maternel.</li>
            <li><strong>Post-partum immédiat :</strong> contrôler la rétraction utérine (globe utérin), les pertes sanguines, les constantes et favoriser la mise au sein précoce.</li>
            <li><strong>Soins du nouveau-né :</strong> sécher, maintenir au chaud pour prévenir l'hypothermie, surveiller la respiration et soutenir l'allaitement précoce.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "sfm-int",
          "Travail, post-partum & nouveau-né",
          [
            {
              q: "En post-partum immédiat, quels éléments faut-il surveiller en priorité chez la mère ?",
              options: [
                "La rétraction utérine, les pertes sanguines et les constantes, tout en favorisant la mise au sein précoce",
                "Uniquement la couleur des draps sans contrôler l'utérus",
                "Aucune surveillance pendant les 6 premières heures"
              ],
              answer: "La rétraction utérine, les pertes sanguines et les constantes, tout en favorisant la mise au sein précoce",
              exp: "La leçon met en avant le contrôle de la rétraction utérine, des pertes sanguines et des constantes, ainsi que la mise au sein précoce."
            },
            {
              q: "Quel geste de base protège le nouveau-né contre l'hypothermie dès la naissance ?",
              options: [
                "Le sécher et le maintenir au chaud",
                "L'exposer à un courant d'air frais",
                "Retarder tout séchage"
              ],
              answer: "Le sécher et le maintenir au chaud",
              exp: "Sécher le nouveau-né et le maintenir au chaud prévient l'hypothermie."
            },
            {
              q: "Que surveille-t-on pendant le travail selon la leçon ?",
              options: [
                "Les contractions utérines, les bruits du cœur fœtal, la progression du travail et l'état maternel",
                "Uniquement l'heure de la journée",
                "Seulement le poids de la mère"
              ],
              answer: "Les contractions utérines, les bruits du cœur fœtal, la progression du travail et l'état maternel",
              exp: "La surveillance du travail porte sur les contractions utérines, les bruits du cœur fœtal, la progression du travail et l'état maternel."
            },
            {
              q: "Quelle surveillance respiratoire et nutritionnelle s'applique au nouveau-né ?",
              options: [
                "Surveiller la respiration et soutenir l'allaitement précoce",
                "Ignorer la respiration",
                "Interdire l'allaitement précoce"
              ],
              answer: "Surveiller la respiration et soutenir l'allaitement précoce",
              exp: "La leçon rappelle de surveiller la respiration du nouveau-né et de soutenir l'allaitement précoce."
            },
            {
              q: "Pourquoi contrôle-t-on la rétraction utérine et les pertes sanguines après l'accouchement ?",
              options: [
                "Pour assurer une surveillance rigoureuse du post-partum immédiat",
                "Parce que cela n'a aucun lien avec le post-partum",
                "Pour éviter de surveiller les constantes"
              ],
              answer: "Pour assurer une surveillance rigoureuse du post-partum immédiat",
              exp: "Le contrôle de la rétraction utérine, des pertes sanguines et des constantes est au cœur du post-partum immédiat."
            }
          ],
          50
        )
      },
      professionnel: {
        label: "Niveau 3 • Professionnel (Urgences obstétricales & réanimation néonatale)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> réagir vite face aux urgences maternelles et à un nouveau-né ne respirant pas à la naissance.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Troubles hypertensifs de la grossesse :</strong> surveiller étroitement la pression artérielle, les signes neurologiques et appliquer le protocole d'urgence sans retard.</li>
            <li><strong>Nouveau-né sans respiration efficace :</strong> sécher, stimuler, libérer les voies aériennes et débuter sans délai la ventilation selon le protocole néonatal.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "sfm-pro",
          "Urgences obstétricales & réanimation néonatale",
          [
            {
              q: "Si un nouveau-né ne respire pas efficacement malgré les premiers gestes, quelle est la conduite immédiate ?",
              options: [
                "Sécher, stimuler, libérer les voies aériennes et débuter sans délai la ventilation selon le protocole néonatal",
                "Attendre 15 minutes avant d'agir",
                "Lui administrer un sédatif"
              ],
              answer: "Sécher, stimuler, libérer les voies aériennes et débuter sans délai la ventilation selon le protocole néonatal",
              exp: "La leçon précise qu'il faut sécher, stimuler, libérer les voies aériennes et ventiler sans délai selon le protocole néonatal."
            },
            {
              q: "Que faut-il faire face aux troubles hypertensifs de la grossesse ?",
              options: [
                "Surveiller étroitement la pression artérielle, les signes neurologiques et appliquer le protocole d'urgence sans retard",
                "Ne plus contrôler la pression artérielle",
                "Reporter toute prise en charge"
              ],
              answer: "Surveiller étroitement la pression artérielle, les signes neurologiques et appliquer le protocole d'urgence sans retard",
              exp: "La surveillance étroite de la PA et des signes neurologiques ainsi que l'application rapide du protocole d'urgence sont essentiels."
            },
            {
              q: "Quel geste précède immédiatement la ventilation chez un nouveau-né sans respiration efficace ?",
              options: [
                "Sécher, stimuler et libérer les voies aériennes",
                "Attendre la fin de la journée",
                "Couvrir le visage"
              ],
              answer: "Sécher, stimuler et libérer les voies aériennes",
              exp: "La leçon enchaîne séchage, stimulation, libération des voies aériennes puis ventilation sans délai selon le protocole."
            },
            {
              q: "Pourquoi surveille-t-on les signes neurologiques en cas de trouble hypertensif de la grossesse ?",
              options: [
                "Pour détecter rapidement une aggravation et appliquer le protocole d'urgence sans retard",
                "Pour retarder les soins",
                "Parce qu'ils sont sans intérêt"
              ],
              answer: "Pour détecter rapidement une aggravation et appliquer le protocole d'urgence sans retard",
              exp: "La surveillance des signes neurologiques et de la PA permet une prise en charge rapide selon le protocole."
            },
            {
              q: "Quelle est la règle de temps face à ces urgences maternelles et néonatales ?",
              options: [
                "Agir sans retard / sans délai selon le protocole",
                "Attendre systématiquement le lendemain",
                "Ignorer les signes"
              ],
              answer: "Agir sans retard / sans délai selon le protocole",
              exp: "La leçon insiste sur l'intervention sans retard ou sans délai selon les protocoles."
            }
          ],
          50
        )
      }
    }
  },
  {
    id: "filiere-sante-publique",
    track: "Santé Publique & Épidémiologie",
    badge: "Indicateurs, PEV & terrain",
    title: "Santé publique : indicateurs, vaccination et prévention",
    summary:
      "Couverture vaccinale, incidence, létalité, mortalité infantile, taux d'abandon vaccinal, qualité des données et riposte.",
    levels: {
      debutant: {
        label: "Niveau 1 • Débutant (Couverture, incidence & létalité)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> savoir calculer et distinguer les indicateurs de base en santé publique.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Couverture vaccinale (%) :</strong> (Personnes vaccinées / Population cible) × 100.</li>
            <li><strong>Incidence (pour 1 000) :</strong> (Nouveaux cas sur la période / Population exposée) × 1 000.</li>
            <li><strong>Létalité (%) :</strong> (Décès liés à la maladie / Cas confirmés de la maladie) × 100.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "sp-deb",
          "Couverture, incidence & létalité",
          [
            {
              q: "Sur 1 000 enfants cibles, 850 ont reçu le vaccin. Quelle est la couverture vaccinale ?",
              options: ["8,5 %", "85 %", "117,6 %"],
              answer: "85 %",
              exp: "Couverture vaccinale = (850 / 1 000) × 100 = 85 %."
            },
            {
              q: "Sur 2 000 personnes exposées, 30 nouveaux cas apparaissent sur la période. Quelle est l'incidence (pour 1 000) ?",
              options: ["15 pour 1 000", "30 pour 1 000", "1,5 pour 1 000"],
              answer: "15 pour 1 000",
              exp: "Incidence = (30 / 2 000) × 1 000 = 15 pour 1 000."
            },
            {
              q: "Parmi 500 cas confirmés, 25 décès sont enregistrés. Quel est le taux de létalité ?",
              options: ["5 %", "20 %", "25 %"],
              answer: "5 %",
              exp: "Létalité = (25 / 500) × 100 = 5 %."
            },
            {
              q: "Quel est le dénominateur de la létalité selon la leçon ?",
              options: [
                "Les cas confirmés de la maladie",
                "La population totale du pays",
                "Les naissances vivantes"
              ],
              answer: "Les cas confirmés de la maladie",
              exp: "La létalité rapporte les décès liés à la maladie aux cas confirmés de cette maladie, multipliés par 100."
            },
            {
              q: "Quel multiplicateur est utilisé pour l'incidence dans la leçon ?",
              options: ["× 1 000", "× 10", "× 100 000"],
              answer: "× 1 000",
              exp: "L'incidence est exprimée pour 1 000 : (Nouveaux cas sur la période / Population exposée) × 1 000."
            }
          ],
          50
        )
      },
      intermediaire: {
        label: "Niveau 2 • Intermédiaire (Mortalité infantile & abandon vaccinal)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> maîtriser le calcul de la mortalité infantile et du taux d'abandon vaccinal.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Mortalité infantile (pour 1 000 NV) :</strong> (Décès d'enfants de moins d'un an / Naissances vivantes) × 1 000.</li>
            <li><strong>Taux d'abandon vaccinal (%) :</strong> ((Dose 1 − Dernière dose) / Dose 1) × 100.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "sp-int",
          "Mortalité infantile & abandon vaccinal",
          [
            {
              q: "On compte 40 décès de moins d'un an pour 1 000 naissances vivantes. Quelle est la mortalité infantile ?",
              options: ["40 pour 1 000 NV", "4 pour 1 000 NV", "40 %"],
              answer: "40 pour 1 000 NV",
              exp: "Mortalité infantile = (40 / 1 000) × 1 000 = 40 pour 1 000 naissances vivantes (NV)."
            },
            {
              q: "200 enfants ont reçu la Dose 1 et 160 ont reçu la Dernière dose. Quel est le taux d'abandon vaccinal ?",
              options: ["20 %", "80 %", "40 %"],
              answer: "20 %",
              exp: "Taux d'abandon = ((200 − 160) / 200) × 100 = (40 / 200) × 100 = 20 %."
            },
            {
              q: "Quel est le dénominateur du taux d'abandon vaccinal selon la leçon ?",
              options: ["La Dose 1", "La Dernière dose", "Les naissances vivantes"],
              answer: "La Dose 1",
              exp: "Le taux d'abandon vaccinal se calcule par ((Dose 1 − Dernière dose) / Dose 1) × 100."
            },
            {
              q: "Quelle tranche d'âge concerne la mortalité infantile dans la formule de la leçon ?",
              options: [
                "Les décès d'enfants de moins d'un an rapportés aux naissances vivantes",
                "Les décès d'adultes de plus de 60 ans",
                "Uniquement les mort-nés"
              ],
              answer: "Les décès d'enfants de moins d'un an rapportés aux naissances vivantes",
              exp: "La mortalité infantile correspond à (Décès d'enfants de moins d'un an / Naissances vivantes) × 1 000."
            },
            {
              q: "Si 100 enfants reçoivent la Dose 1 et 90 la Dernière dose, quel est le taux d'abandon vaccinal ?",
              options: ["10 %", "90 %", "1 %"],
              answer: "10 %",
              exp: "((100 − 90) / 100) × 100 = 10 %."
            }
          ],
          50
        )
      },
      professionnel: {
        label: "Niveau 3 • Professionnel (Interprétation & décision de terrain)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> interpréter un indicateur de terrain pour guider l'action de santé publique.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Taux d'abandon vaccinal élevé :</strong> indique souvent une rupture dans le suivi ou l'accès aux doses suivantes, à corriger par le rappel des familles, la sensibilisation et des stratégies de proximité.</li>
            <li><strong>Fiabilité des données :</strong> numérateur et dénominateur doivent correspondre à la même zone géographique et à la même période.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "sp-pro",
          "Interprétation & décision de terrain",
          [
            {
              q: "Quel est l'enseignement de la leçon face à un taux d'abandon vaccinal élevé entre la première et la dernière dose ?",
              options: [
                "Renforcer le suivi/rappel des familles, la sensibilisation et les stratégies de proximité",
                "Ignorer l'écart entre la première et la dernière dose",
                "Calculer l'indicateur sur deux périodes différentes sans contrôle"
              ],
              answer: "Renforcer le suivi/rappel des familles, la sensibilisation et les stratégies de proximité",
              exp: "Un taux d'abandon élevé traduit souvent une rupture de suivi à corriger par le rappel des familles, la sensibilisation et la proximité."
            },
            {
              q: "Quelle règle garantit la fiabilité des données pour calculer un indicateur ?",
              options: [
                "Numérateur et dénominateur doivent correspondre à la même zone géographique et à la même période",
                "Mélanger des périodes différentes sans vérification",
                "Utiliser une zone différente au numérateur et au dénominateur"
              ],
              answer: "Numérateur et dénominateur doivent correspondre à la même zone géographique et à la même période",
              exp: "La cohérence géographique et temporelle entre numérateur et dénominateur est indispensable."
            },
            {
              q: "Que peut révéler un taux d'abandon vaccinal élevé ?",
              options: [
                "Une rupture dans le suivi ou l'accès aux doses suivantes",
                "Une absence totale de population cible",
                "L'inutilité du suivi"
              ],
              answer: "Une rupture dans le suivi ou l'accès aux doses suivantes",
              exp: "La leçon indique qu'un taux d'abandon élevé signale souvent une rupture de suivi ou d'accès aux doses suivantes."
            },
            {
              q: "Quelles stratégies aident à réduire l'abandon vaccinal selon la leçon ?",
              options: [
                "Le rappel des familles, la sensibilisation et les stratégies de proximité",
                "L'arrêt de la sensibilisation",
                "La suppression des rendez-vous"
              ],
              answer: "Le rappel des familles, la sensibilisation et les stratégies de proximité",
              exp: "Le rappel des familles, la sensibilisation et les stratégies de proximité répondent directement au problème."
            },
            {
              q: "Pourquoi vérifier la période d'observation d'un indicateur ?",
              options: [
                "Pour assurer la fiabilité et la comparabilité des données calculées",
                "Pour compliquer le calcul",
                "Sans raison particulière"
              ],
              answer: "Pour assurer la fiabilité et la comparabilité des données calculées",
              exp: "La même période et la même zone géographique garantissent la fiabilité de l'indicateur."
            }
          ],
          50
        )
      }
    }
  },
  {
    id: "filiere-fondamentaux",
    track: "Biologie, Anatomie & Physiologie",
    badge: "Fondamentaux scientifiques",
    title: "Anatomie, physiologie & chaîne de transmission",
    summary:
      "Grands systèmes de l'organisme, chaîne de transmission infectieuse et lien entre perfusion/oxygénation et signes cliniques.",
    levels: {
      debutant: {
        label: "Niveau 1 • Débutant (Grands systèmes physiologiques)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> associer chaque grand système de l'organisme à sa fonction principale.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Système cardiovasculaire :</strong> assure la circulation du sang pour transporter l'oxygène, les nutriments et les déchets.</li>
            <li><strong>Système respiratoire :</strong> assure les échanges gazeux (apport d'oxygène et élimination du dioxyde de carbone).</li>
            <li><strong>Système rénal :</strong> filtre le sang, produit l'urine et régule l'eau ainsi que les électrolytes.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "bio-deb",
          "Grands systèmes physiologiques",
          [
            {
              q: "Quel système assure la filtration du sang, la production d'urine et la régulation de l'eau et des électrolytes ?",
              options: ["Le système rénal", "Le système digestif", "Le système osseux"],
              answer: "Le système rénal",
              exp: "Le système rénal filtre le sang, produit l'urine et régule l'eau ainsi que les électrolytes."
            },
            {
              q: "Quelle est la fonction principale du système respiratoire selon la leçon ?",
              options: [
                "Assurer les échanges gazeux (apport d'oxygène et élimination du dioxyde de carbone)",
                "Filtrer l'urine",
                "Produire la bile"
              ],
              answer: "Assurer les échanges gazeux (apport d'oxygène et élimination du dioxyde de carbone)",
              exp: "Le système respiratoire assure les échanges gazeux : apport d'oxygène et élimination du dioxyde de carbone."
            },
            {
              q: "Quel est le rôle du système cardiovasculaire décrit dans la leçon ?",
              options: [
                "Assurer la circulation du sang pour transporter l'oxygène, les nutriments et les déchets",
                "Filtrer l'urine",
                "Produire des sucs gastriques"
              ],
              answer: "Assurer la circulation du sang pour transporter l'oxygène, les nutriments et les déchets",
              exp: "Le système cardiovasculaire fait circuler le sang pour transporter l'oxygène, les nutriments et les déchets."
            },
            {
              q: "Quel gaz est apporté et quel gaz est éliminé par le système respiratoire ?",
              options: [
                "Apport d'oxygène et élimination du dioxyde de carbone",
                "Apport d'azote et élimination d'eau uniquement",
                "Aucun échange gazeux"
              ],
              answer: "Apport d'oxygène et élimination du dioxyde de carbone",
              exp: "La leçon précise l'apport d'oxygène et l'élimination du dioxyde de carbone."
            },
            {
              q: "Quel système régule l'eau et les électrolytes tout en produisant l'urine ?",
              options: ["Le système rénal", "Le système cardiovasculaire", "Le système respiratoire"],
              answer: "Le système rénal",
              exp: "C'est le rôle du système rénal tel qu'enseigné dans la leçon."
            }
          ],
          50
        )
      },
      intermediaire: {
        label: "Niveau 2 • Intermédiaire (Chaîne de transmission & prévention)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> comprendre la chaîne de transmission d'un agent infectieux et comment la rompre.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Chaîne de transmission :</strong> agent infectieux, réservoir, porte de sortie, mode de transmission, porte d'entrée et hôte réceptif.</li>
            <li><strong>Prévention :</strong> agir sur l'un des maillons (hygiène, protection adaptée, assainissement, vaccination) permet de freiner la propagation.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "bio-int",
          "Chaîne de transmission & prévention",
          [
            {
              q: "Quel est l'intérêt de connaître les maillons de la chaîne de transmission en prévention ?",
              options: [
                "Agir sur un ou plusieurs maillons pour freiner la propagation de l'agent infectieux",
                "Supprimer toute mesure d'hygiène",
                "Considérer qu'aucune prévention n'est possible"
              ],
              answer: "Agir sur un ou plusieurs maillons pour freiner la propagation de l'agent infectieux",
              exp: "Agir sur un ou plusieurs maillons de la chaîne de transmission freine la propagation de l'agent infectieux."
            },
            {
              q: "Quels moyens de prévention sont cités pour agir sur les maillons de la chaîne ?",
              options: [
                "L'hygiène, la protection adaptée, l'assainissement et la vaccination",
                "Uniquement l'absence de mesures",
                "L'ignorance du mode de transmission"
              ],
              answer: "L'hygiène, la protection adaptée, l'assainissement et la vaccination",
              exp: "La leçon cite l'hygiène, la protection adaptée, l'assainissement et la vaccination."
            },
            {
              q: "Quels maillons figurent dans la chaîne de transmission décrite dans la leçon ?",
              options: [
                "Agent infectieux, réservoir, porte de sortie, mode de transmission, porte d'entrée et hôte réceptif",
                "Uniquement l'hôte réceptif",
                "Seulement l'assainissement"
              ],
              answer: "Agent infectieux, réservoir, porte de sortie, mode de transmission, porte d'entrée et hôte réceptif",
              exp: "La leçon énumère ces six maillons de la chaîne de transmission."
            },
            {
              q: "Quel est l'effet d'une action ciblée sur un maillon de la chaîne de transmission ?",
              options: [
                "Freiner la propagation de l'agent infectieux",
                "Accélérer la transmission",
                "Supprimer le réservoir naturellement"
              ],
              answer: "Freiner la propagation de l'agent infectieux",
              exp: "Intervenir sur un maillon permet de freiner la propagation."
            },
            {
              q: "Quelle mesure fait partie des actions de prévention mentionnées ?",
              options: ["La vaccination", "L'absence d'hygiène", "L'abandon de la protection adaptée"],
              answer: "La vaccination",
              exp: "La vaccination fait partie des moyens cités dans la leçon pour freiner la propagation."
            }
          ],
          50
        )
      },
      professionnel: {
        label: "Niveau 3 • Professionnel (Perfusion tissulaire & signes cliniques)",
        lesson: `
          <p><strong>Objectif de la leçon :</strong> relier une baisse de perfusion ou d'oxygénation aux manifestations cliniques observées.</p>
          <ul style="padding-left:18px;margin:6px 0 12px;">
            <li><strong>Baisse de perfusion rénale :</strong> réduit la filtration du sang au niveau des reins et diminue le volume des urines (oligurie).</li>
            <li><strong>Défaut d'oxygénation ou de circulation :</strong> retentit rapidement sur l'état général et les constantes vitales.</li>
          </ul>
        `,
        exercises: buildLessonExercises(
          "bio-pro",
          "Perfusion tissulaire & signes cliniques",
          [
            {
              q: "Selon la leçon, pourquoi une baisse de perfusion rénale diminue-t-elle le volume des urines ?",
              options: [
                "Parce qu'elle réduit la filtration du sang au niveau des reins",
                "Parce qu'elle augmente la filtration rénale",
                "Parce qu'elle supprime le rôle du cœur"
              ],
              answer: "Parce qu'elle réduit la filtration du sang au niveau des reins",
              exp: "Une baisse de perfusion rénale diminue la filtration du sang au niveau des reins et réduit le volume des urines."
            },
            {
              q: "Quel est l'impact d'un défaut d'oxygénation ou de circulation selon la leçon ?",
              options: [
                "Il retentit rapidement sur l'état général et les constantes vitales",
                "Il n'a aucun effet sur les constantes vitales",
                "Il améliore toujours les constantes vitales"
              ],
              answer: "Il retentit rapidement sur l'état général et les constantes vitales",
              exp: "La leçon indique qu'un défaut d'oxygénation ou de circulation retentit rapidement sur l'état général et les constantes vitales."
            },
            {
              q: "Comment appelle-t-on dans la leçon la diminution du volume des urines liée à une baisse de perfusion rénale ?",
              options: ["Une diminution du volume des urines (oligurie)", "Une polyurie excessive", "Une absence de filtration"],
              answer: "Une diminution du volume des urines (oligurie)",
              exp: "La baisse de filtration rénale liée à une moindre perfusion diminue le volume des urines (oligurie)."
            },
            {
              q: "Pourquoi surveille-t-on les constantes vitales face à un défaut de circulation ou d'oxygénation ?",
              options: [
                "Car le retentissement sur l'état général et les constantes vitales est rapide",
                "Parce que les constantes ne changent jamais",
                "Pour retarder l'observation clinique"
              ],
              answer: "Car le retentissement sur l'état général et les constantes vitales est rapide",
              exp: "Le retentissement rapide sur l'état général et les constantes justifie une surveillance attentive."
            },
            {
              q: "Quel organe filtre le sang et voit son volume d'urine diminuer lors d'une baisse de perfusion rénale ?",
              options: ["Les reins", "Les poumons", "L'estomac"],
              answer: "Les reins",
              exp: "La filtration du sang s'effectue au niveau des reins."
            }
          ],
          50
        )
      }
    }
  }
];

/* ==========================================================================
   2. UTILITAIRES & CONNEXION SUPABASE
   ========================================================================== */

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function tryParseJsonArray(str) {
  try {
    const parsed = JSON.parse(str);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function normalizeText(val) {
  return String(val ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll(",", ".")
    .replace(/\s+/g, " ");
}

function isAnswerMatch(userAnswer, expectedAnswer) {
  const u = normalizeText(userAnswer);
  const e = normalizeText(expectedAnswer);
  if (!u || !e) return false;
  if (u === e) return true;

  const candidates = e.split(/[|;]/).map((part) => part.trim()).filter(Boolean);
  for (const cand of candidates) {
    if (u === cand) return true;

    const uCleanNum = u.replace(/[^0-9.-]/g, "");
    const eCleanNum = cand.replace(/[^0-9.-]/g, "");
    const uNum = Number.parseFloat(uCleanNum);
    const eNum = Number.parseFloat(eCleanNum);

    const uHasOnlyNumberAndUnit =
      /^[0-9.,\s%+-]+$/.test(u) ||
      /^[0-9.,+-]+\s*(%|pour\s*1\s*000|pour\s*1000|nv)?$/.test(u);

    if (
      uHasOnlyNumberAndUnit &&
      uCleanNum !== "" &&
      eCleanNum !== "" &&
      !Number.isNaN(uNum) &&
      !Number.isNaN(eNum) &&
      Math.abs(uNum - eNum) < 0.01
    ) {
      return true;
    }
  }

  return false;
}

function createSupabaseClient() {
  if (supabaseClient) return supabaseClient;

  const rawCfg = window.MISS_AKA_CONFIG || window.MON_SAGE_COMPAGNON_CONFIG || {};
  const cfg = {};
  for (const [k, v] of Object.entries(rawCfg)) {
    cfg[k.toLowerCase()] = v;
  }

  const supabaseUrl = cfg.supabaseurl || cfg.url || "";
  const supabaseKey = cfg.supabaseanonkey || cfg.anonkey || cfg.key || "";

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    throw new Error("SDK Supabase non chargé (vérifier le script CDN dans index.html).");
  }

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Configuration Supabase manquante (window.MISS_AKA_CONFIG).");
  }

  supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
  return supabaseClient;
}

function updateNetworkBadge() {
  const online = navigator.onLine;
  document.querySelectorAll("#network").forEach((el) => {
    el.textContent = online ? "• En ligne" : "• Hors ligne";
  });
}

function updateVisitedCounter() {
  const el = document.getElementById("visitedCount");
  if (el) {
    el.textContent = String(visitedModules.size);
  }
}

/* ==========================================================================
   3. MENU LATÉRAL (DRAWER) & MODALE PÉDAGOGIQUE (LEÇON + 50 EXERCICES / LEÇON)
   ========================================================================== */

function openDrawer() {
  const drawer = document.getElementById("sideDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const openBtn = document.getElementById("openDrawerBtn");

  if (!drawer || !backdrop) return;
  backdrop.classList.remove("hidden");
  requestAnimationFrame(() => {
    backdrop.classList.add("is-visible");
    drawer.classList.add("is-open");
  });

  drawer.setAttribute("aria-hidden", "false");
  if (openBtn) openBtn.setAttribute("aria-expanded", "true");
  document.body.classList.add("drawer-open");
}

function closeDrawer() {
  const drawer = document.getElementById("sideDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const openBtn = document.getElementById("openDrawerBtn");

  if (!drawer || !backdrop) return;
  drawer.classList.remove("is-open");
  backdrop.classList.remove("is-visible");
  drawer.setAttribute("aria-hidden", "true");
  if (openBtn) openBtn.setAttribute("aria-expanded", "false");
  document.body.classList.remove("drawer-open");

  window.setTimeout(() => {
    if (!drawer.classList.contains("is-open")) {
      backdrop.classList.add("hidden");
    }
  }, 280);
}

function setActiveDrawerLink(targetId) {
  document.querySelectorAll(".drawer-link").forEach((btn) => {
    const isMatch = btn.getAttribute("data-target") === targetId;
    btn.classList.toggle("is-active", isMatch);
  });
}

function openModuleDialog(title, contentHtml) {
  const dialog = document.getElementById("moduleDialog");
  const titleEl = document.getElementById("dialogTitle");
  const bodyEl = document.getElementById("dialogBody");
  if (!dialog || !titleEl || !bodyEl) return;

  titleEl.textContent = title || "Détail du module";
  bodyEl.innerHTML = contentHtml || "";

  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeModuleDialog() {
  const dialog = document.getElementById("moduleDialog");
  if (!dialog) return;
  if (typeof dialog.close === "function") {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
  }
}

function renderTrackModalContent(trackItem, initialLevel = "debutant", pageIndex = 0) {
  const levelsOrder = ["debutant", "intermediaire", "professionnel"];
  const activeLevel = levelsOrder.includes(initialLevel) ? initialLevel : "debutant";
  const levelData = trackItem.levels[activeLevel];
  const allExercises = levelData.exercises || [];
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(allExercises.length / pageSize));
  const safePage = Math.min(Math.max(0, Number(pageIndex) || 0), totalPages - 1);
  const startIdx = safePage * pageSize;
  const pageExercises = allExercises.slice(startIdx, startIdx + pageSize);

  const tabsHtml = levelsOrder
    .map((lvlKey) => {
      const shortName =
        lvlKey === "debutant"
          ? "Débutant"
          : lvlKey === "intermediaire"
          ? "Intermédiaire"
          : "Professionnel";
      const isSelected = lvlKey === activeLevel;
      return `
        <button
          type="button"
          class="level-tab-btn"
          data-track-id="${escapeHtml(trackItem.id)}"
          data-level="${escapeHtml(lvlKey)}"
          style="padding:7px 12px;font-size:0.82rem;border-radius:999px;border:1px solid ${
            isSelected ? "var(--accent)" : "var(--border)"
          };background:${isSelected ? "var(--accent)" : "var(--surface-tint)"};color:${
            isSelected ? "#ffffff" : "var(--ink)"
          };box-shadow:none;"
        >
          ${escapeHtml(shortName)}
        </button>
      `;
    })
    .join("");

  const paginationHtml = Array.from({ length: totalPages }, (_, idx) => {
    const pStart = idx * pageSize + 1;
    const pEnd = Math.min((idx + 1) * pageSize, allExercises.length);
    const active = idx === safePage;
    return `
      <button
        type="button"
        class="ex-page-btn"
        data-page="${idx}"
        style="padding:6px 10px;font-size:0.78rem;border-radius:9px;border:1px solid ${
          active ? "var(--accent)" : "var(--border)"
        };background:${active ? "var(--accent)" : "#ffffff"};color:${
          active ? "#ffffff" : "var(--ink)"
        };box-shadow:none;"
      >
        ${pStart}–${pEnd}
      </button>
    `;
  }).join("");

  const exercisesHtml = pageExercises
    .map((ex, relIdx) => {
      const globalNum = startIdx + relIdx + 1;
      const optionsHtml = (ex.options || [])
        .map(
          (opt, oIdx) => `
          <label style="display:flex;align-items:flex-start;gap:8px;font-weight:500;margin-bottom:8px;cursor:pointer;">
            <input
              type="radio"
              name="mini_ex_${escapeHtml(ex.id)}"
              value="${escapeHtml(opt)}"
              id="mini_${escapeHtml(ex.id)}_${oIdx}"
              style="margin-top:4px;"
            />
            <span>${escapeHtml(opt)}</span>
          </label>
        `
        )
        .join("");

      return `
        <div style="margin-bottom:14px;padding:12px;border:1px solid var(--border);border-radius:12px;background:#ffffff;">
          <p style="font-weight:700;color:var(--ink);margin-bottom:8px;">
            Question ${globalNum} / ${allExercises.length} : ${escapeHtml(ex.question)}
          </p>
          ${optionsHtml}
          <button
            type="button"
            class="check-mini-ex-btn"
            data-ex-id="${escapeHtml(ex.id)}"
            style="padding:7px 12px;font-size:0.82rem;background:var(--accent-soft);color:var(--accent);border:1px solid rgba(15,118,110,0.28);box-shadow:none;"
          >
            Vérifier et voir le corrigé
          </button>
          <div id="mini_feedback_${escapeHtml(ex.id)}" class="hidden" style="margin-top:8px;margin-bottom:12px;padding:10px;border-radius:10px;font-size:0.88rem;"></div>
        </div>
      `;
    })
    .join("");

  openModuleDialog(
    `${trackItem.track} — ${trackItem.title}`,
    `
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
      ${tabsHtml}
    </div>

    <section id="lesson-block" style="padding:14px;border-radius:14px;background:linear-gradient(145deg,#f0fdf9 0%,#ffffff 100%);border:1.5px solid #99d5c9;margin-bottom:16px;">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <span style="display:inline-block;font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#0f766e;background:rgba(15,118,110,0.12);padding:3px 9px;border-radius:999px;">
          📖 Cours &amp; Leçon
        </span>
        <span style="font-size:0.8rem;font-weight:700;color:var(--muted);">
          ${escapeHtml(levelData.label)}
        </span>
      </div>

      <div style="color:var(--ink);font-size:0.94rem;">
        ${levelData.lesson}
      </div>

      <div style="margin-top:10px;padding-top:10px;border-top:1px dashed #bce0d6;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
        <span style="font-size:0.82rem;color:var(--muted);">
          <strong>${allExercises.length} exercices corrigés</strong> basés sur cette leçon ci-dessous
        </span>
        <button
          type="button"
          id="jumpToExercisesBtn"
          style="padding:6px 11px;font-size:0.8rem;border-radius:9px;background:var(--accent);color:#ffffff;border:none;box-shadow:none;"
        >
          Aller aux exercices ↓
        </button>
      </div>
    </section>

    <section id="exercises-block">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <h4 style="margin:0;">✍️ Exercices d'application &amp; corrigés (${startIdx + 1} à ${
          startIdx + pageExercises.length
        } / ${allExercises.length})</h4>
        <button
          type="button"
          id="backToLessonBtn"
          style="padding:5px 10px;font-size:0.78rem;border-radius:9px;background:var(--surface-tint);color:var(--accent);border:1px solid var(--border);box-shadow:none;"
        >
          ↑ Relire la leçon
        </button>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
        ${paginationHtml}
      </div>

      ${exercisesHtml}
    </section>
  `
  );

  const jumpBtn = document.getElementById("jumpToExercisesBtn");
  const exBlock = document.getElementById("exercises-block");
  if (jumpBtn && exBlock) {
    jumpBtn.addEventListener("click", () => {
      exBlock.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const backBtn = document.getElementById("backToLessonBtn");
  const lessonBlock = document.getElementById("lesson-block");
  if (backBtn && lessonBlock) {
    backBtn.addEventListener("click", () => {
      lessonBlock.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  document.querySelectorAll(".level-tab-btn").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      const nextLvl = tabBtn.getAttribute("data-level") || "debutant";
      renderTrackModalContent(trackItem, nextLvl, 0);
    });
  });

  document.querySelectorAll(".ex-page-btn").forEach((pageBtn) => {
    pageBtn.addEventListener("click", () => {
      const nextPage = Number(pageBtn.getAttribute("data-page") || 0);
      renderTrackModalContent(trackItem, activeLevel, nextPage);
    });
  });

  document.querySelectorAll(".check-mini-ex-btn").forEach((checkBtn) => {
    checkBtn.addEventListener("click", () => {
      const exId = checkBtn.getAttribute("data-ex-id");
      const ex = allExercises.find((item) => item.id === exId);
      const fbEl = document.getElementById(`mini_feedback_${exId}`);
      if (!ex || !fbEl) return;

      const selected = document.querySelector(`input[name="mini_ex_${CSS.escape(exId)}"]:checked`);
      if (!selected) {
        fbEl.classList.remove("hidden");
        fbEl.style.background = "#fef9c3";
        fbEl.style.color = "#713f12";
        fbEl.innerHTML = `<strong>Astuce :</strong> sélectionnez une proposition avant de vérifier.`;
        return;
      }

      const isRight = isAnswerMatch(selected.value, ex.answer);
      completedPracticeKeys.add(`${trackItem.id}:${activeLevel}:${exId}`);

      fbEl.classList.remove("hidden");
      fbEl.style.background = isRight ? "#dcfce7" : "#fee2e2";
      fbEl.style.color = isRight ? "#14532d" : "#7f1d1d";
      fbEl.innerHTML = `
        <div><strong>${isRight ? "✅ Bonne réponse !" : "❌ À revoir"}</strong></div>
        <div style="margin-top:4px;"><strong>Corrigé :</strong> ${escapeHtml(ex.answer)}</div>
        <div style="margin-top:4px;"><strong>Explication :</strong> ${escapeHtml(ex.explanation)}</div>
      `;
    });
  });
}

function initDrawerControls(onLogoutClick) {
  const openBtn = document.getElementById("openDrawerBtn");
  const closeBtn = document.getElementById("closeDrawerBtn");
  const backdrop = document.getElementById("drawerBackdrop");
  const drawer = document.getElementById("sideDrawer");
  const drawerLogoutBtn = document.getElementById("drawerLogoutBtn");
  const quickEpidemio = document.getElementById("drawerQuickEpidemio");
  const syncNowBtn = document.getElementById("drawerSyncNow");

  if (openBtn) openBtn.addEventListener("click", openDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);

  document.querySelectorAll(".drawer-link").forEach((linkBtn) => {
    linkBtn.addEventListener("click", () => {
      const targetId = linkBtn.getAttribute("data-target");
      setActiveDrawerLink(targetId);
      closeDrawer();

      const section = targetId ? document.getElementById(targetId) : null;
      if (section) {
        window.setTimeout(() => {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 140);
      }
    });
  });

  if (quickEpidemio) {
    quickEpidemio.addEventListener("click", () => {
      closeDrawer();
      const spTrack = CURRICULUM_DATA.find((t) => t.id === "filiere-sante-publique");
      if (spTrack) {
        visitedModules.add(spTrack.id);
        updateVisitedCounter();
        renderTrackModalContent(spTrack, "debutant", 0);
      }
    });
  }

  if (syncNowBtn) {
    syncNowBtn.addEventListener("click", async () => {
      closeDrawer();
      const syncLabelEl = document.getElementById("syncLabel");
      if (syncLabelEl) syncLabelEl.textContent = "Synchronisation en cours...";
      await loadExams(currentAssessmentId);
      await loadMyResults();
      if (syncLabelEl) syncLabelEl.textContent = "Connecté à Mon Sage Compagnon";
    });
  }

  if (drawerLogoutBtn && typeof onLogoutClick === "function") {
    drawerLogoutBtn.addEventListener("click", async () => {
      closeDrawer();
      await onLogoutClick();
    });
  }

  if (drawer) {
    let startX = 0;
    let currentX = 0;
    let tracking = false;

    drawer.addEventListener(
      "touchstart",
      (e) => {
        if (!drawer.classList.contains("is-open")) return;
        startX = e.touches[0].clientX;
        currentX = startX;
        tracking = true;
        drawer.style.transition = "none";
      },
      { passive: true }
    );

    drawer.addEventListener(
      "touchmove",
      (e) => {
        if (!tracking) return;
        currentX = e.touches[0].clientX;
        const deltaX = Math.min(0, currentX - startX);
        drawer.style.transform = `translateX(${deltaX}px)`;
      },
      { passive: true }
    );

    drawer.addEventListener("touchend", () => {
      if (!tracking) return;
      tracking = false;
      drawer.style.transition = "";
      drawer.style.transform = "";
      if (currentX - startX < -65) {
        closeDrawer();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDrawer();
    }
  });
}

/* ==========================================================================
   4. AFFICHAGE DES FILIÈRES, COURS & EXERCICES PAR NIVEAU
   ========================================================================== */

async function loadLearningModules() {
  const container = document.getElementById("modules");
  if (!container) return;

  container.innerHTML = CURRICULUM_DATA.map(
    (trackItem) => `
      <article class="module-card">
        <div>
          <span style="display:inline-block;font-size:0.72rem;font-weight:800;color:var(--accent);background:var(--accent-soft);padding:3px 9px;border-radius:999px;margin-bottom:8px;">
            ${escapeHtml(trackItem.badge)}
          </span>
          <h3>${escapeHtml(trackItem.track)}</h3>
          <p style="font-weight:600;color:var(--ink);margin-bottom:6px;">${escapeHtml(trackItem.title)}</p>
          <p>${escapeHtml(trackItem.summary)}</p>
        </div>
        <button
          type="button"
          class="primary open-module-btn"
          data-track-id="${escapeHtml(trackItem.id)}"
        >
          Cours &amp; 150 exercices corrigés
        </button>
      </article>
    `
  ).join("");

  container.querySelectorAll(".open-module-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const trackId = btn.getAttribute("data-track-id") || "";
      const trackItem = CURRICULUM_DATA.find((item) => item.id === trackId);
      if (!trackItem) return;

      visitedModules.add(trackItem.id);
      updateVisitedCounter();
      renderTrackModalContent(trackItem, "debutant", 0);
    });
  });
}

/* ==========================================================================
   5. ÉPREUVES SUPABASE & HISTORIQUE DES RÉSULTATS
   ========================================================================== */

async function loadExams(selectedAssessmentId = null) {
  const container = document.getElementById("exam-container");
  if (!container) return;

  if (!supabaseClient) {
    container.innerHTML = `<p>Connectez-vous pour charger les épreuves disponibles.</p>`;
    return;
  }

  container.innerHTML = `<p>Chargement des épreuves...</p>`;

  const { data: assessments, error: assessError } = await supabaseClient
    .from("assessments")
    .select("*")
    .order("created_at", { ascending: true });

  if (assessError) {
    container.innerHTML = `<p>Impossible de charger les épreuves : ${escapeHtml(assessError.message)}</p>`;
    return;
  }

  if (!assessments || assessments.length === 0) {
    container.innerHTML = `<p>Aucune épreuve enregistrée dans Supabase pour le moment. Utilisez les fiches « Cours &amp; 150 exercices corrigés » ci-dessus pour vous entraîner dès maintenant.</p>`;
    return;
  }

  availableAssessments = assessments;
  const activeAssessment =
    assessments.find((a) => String(a.id) === String(selectedAssessmentId || currentAssessmentId)) ||
    assessments[0];
  currentAssessmentId = activeAssessment.id;

  const { data: questions, error: qError } = await supabaseClient
    .from("assessment_questions")
    .select("*")
    .eq("assessment_id", activeAssessment.id);

  if (qError) {
    container.innerHTML = `<p>Erreur lors du chargement des questions : ${escapeHtml(qError.message)}</p>`;
    return;
  }

  const qList = questions || [];

  const selectorHtml =
    assessments.length > 1
      ? `
      <label for="assessmentSelect" style="margin-bottom:16px;">
        Choisir une épreuve
        <select id="assessmentSelect">
          ${assessments
            .map(
              (a) => `
            <option value="${escapeHtml(a.id)}" ${String(a.id) === String(activeAssessment.id) ? "selected" : ""}>
              ${escapeHtml(a.title || a.id)}
            </option>
          `
            )
            .join("")}
        </select>
      </label>
    `
      : "";

  const questionsHtml = qList
    .map((q, index) => {
      const qId = q.id;
      const prompt = q.question_text || q.prompt || q.question || `Question ${index + 1}`;
      const pts = Number(q.points ?? 1) || 1;
      const options = Array.isArray(q.options)
        ? q.options
        : typeof q.options === "string"
        ? tryParseJsonArray(q.options)
        : null;

      if (options && options.length > 0) {
        const optsHtml = options
          .map(
            (opt, optIdx) => `
            <label style="display:flex;align-items:center;gap:8px;font-weight:500;margin-bottom:8px;cursor:pointer;">
              <input
                type="radio"
                name="q_${escapeHtml(qId)}"
                value="${escapeHtml(opt)}"
                id="q_${escapeHtml(qId)}_${optIdx}"
              />
              <span>${escapeHtml(opt)}</span>
            </label>
          `
          )
          .join("");

        return `
          <div style="margin-bottom:16px;padding:14px;border:1px solid var(--border);border-radius:12px;background:#ffffff;">
            <p style="font-weight:700;color:var(--ink);margin-bottom:10px;">
              ${index + 1}. ${escapeHtml(prompt)} <span style="font-weight:600;color:var(--accent);font-size:0.85rem;">(${pts} pt${pts > 1 ? "s" : ""})</span>
            </p>
            ${optsHtml}
          </div>
        `;
      }

      return `
        <div style="margin-bottom:16px;padding:14px;border:1px solid var(--border);border-radius:12px;background:#ffffff;">
          <label for="q_input_${escapeHtml(qId)}" style="margin-bottom:0;">
            ${index + 1}. ${escapeHtml(prompt)} <span style="font-weight:600;color:var(--accent);font-size:0.85rem;">(${pts} pt${pts > 1 ? "s" : ""})</span>
            <input
              type="text"
              id="q_input_${escapeHtml(qId)}"
              name="q_${escapeHtml(qId)}"
              placeholder="Saisissez votre réponse"
            />
          </label>
        </div>
      `;
    })
    .join("");

  container.innerHTML = `
    <div>
      ${selectorHtml}
      <h3>${escapeHtml(activeAssessment.title || "Épreuve pratique")}</h3>
      ${activeAssessment.description ? `<p>${escapeHtml(activeAssessment.description)}</p>` : ""}
      <form id="examForm">
        ${questionsHtml}
        <div class="form-actions" style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="submit" class="primary">Valider mes réponses</button>
          <button type="button" id="resetExamBtn">Effacer mes réponses</button>
        </div>
      </form>
      <div id="examCorrection" class="hidden"></div>
    </div>
  `;

  const selectorEl = document.getElementById("assessmentSelect");
  if (selectorEl) {
    selectorEl.addEventListener("change", async (e) => {
      await loadExams(e.target.value);
    });
  }

  const resetBtn = document.getElementById("resetExamBtn");
  const examForm = document.getElementById("examForm");
  if (resetBtn && examForm) {
    resetBtn.addEventListener("click", () => {
      examForm.reset();
      const correctionEl = document.getElementById("examCorrection");
      if (correctionEl) {
        correctionEl.classList.add("hidden");
        correctionEl.innerHTML = "";
      }
    });
  }

  if (examForm) {
    examForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await submitExam(activeAssessment, qList);
    });
  }
}

async function submitExam(assessment, questions) {
  const correctionEl = document.getElementById("examCorrection");
  if (!correctionEl) return;

  let score = 0;
  let total = 0;
  const details = [];

  questions.forEach((q, idx) => {
    const pts = Number(q.points ?? 1) || 1;
    total += pts;

    let userAnswer = "";
    const checked = document.querySelector(`input[name="q_${CSS.escape(String(q.id))}"]:checked`);
    const textInput = document.getElementById(`q_input_${q.id}`);

    if (checked) {
      userAnswer = checked.value;
    } else if (textInput) {
      userAnswer = textInput.value.trim();
    }

    const expected = String(q.correct_answer ?? q.answer ?? "").trim();
    const isCorrect = isAnswerMatch(userAnswer, expected);

    if (isCorrect) {
      score += pts;
    }

    details.push(`
      <li style="margin-bottom:8px;">
        <strong>Q${idx + 1} :</strong> ${isCorrect ? "✅ Validé" : "❌ À revoir"}
        ${userAnswer ? `<span style="color:var(--muted);"> (Réponse : <em>${escapeHtml(userAnswer)}</em>)</span>` : ""}
        ${q.explanation ? ` — <span>${escapeHtml(q.explanation)}</span>` : ""}
      </li>
    `);
  });

  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  correctionEl.classList.remove("hidden");
  correctionEl.innerHTML = `
    <h4>Résultat : ${score} / ${total} pts (${percentage}%)</h4>
    <ul style="padding-left:18px;margin:8px 0 0;">${details.join("")}</ul>
  `;
  correctionEl.scrollIntoView({ behavior: "smooth", block: "nearest" });

  if (supabaseClient) {
    const {
      data: { user }
    } = await supabaseClient.auth.getUser();

    if (user) {
      const { error } = await supabaseClient.from("results").insert({
        user_id: user.id,
        assessment_id: assessment.id,
        score,
        total,
        completed_at: new Date().toISOString()
      });

      if (!error) {
        await loadMyResults();
      }
    }
  }
}

function getAssessmentTitleById(assessmentId) {
  const found = availableAssessments.find((a) => String(a.id) === String(assessmentId));
  return found?.title || assessmentId || "Épreuve";
}

async function loadMyResults() {
  const container = document.getElementById("my-results-container");
  if (!container || !supabaseClient) return;

  const {
    data: { user }
  } = await supabaseClient.auth.getUser();

  if (!user) {
    container.innerHTML = "";
    return;
  }

  const { data: rows, error } = await supabaseClient
    .from("results")
    .select("score, total, completed_at, assessment_id")
    .eq("user_id", user.id)
    .order("completed_at", { ascending: false })
    .limit(10);

  if (error) {
    container.innerHTML = `<p>Impossible de charger l’historique : ${escapeHtml(error.message)}</p>`;
    return;
  }

  if (!rows || rows.length === 0) {
    container.innerHTML = `
      <div>
        <h4>Mes derniers résultats</h4>
        <p style="margin-bottom:0;">Aucun résultat enregistré pour le moment. Validez une épreuve pour suivre votre progression.</p>
      </div>
    `;
    return;
  }

  const itemsHtml = rows
    .map((r) => {
      const dateStr = r.completed_at
        ? new Date(r.completed_at).toLocaleString("fr-FR")
        : "";
      const titleLabel = getAssessmentTitleById(r.assessment_id);
      return `
        <li>
          <span><strong>${escapeHtml(r.score)} / ${escapeHtml(r.total)} pts</strong> — ${escapeHtml(titleLabel)}</span>
          ${dateStr ? `<small style="color:var(--muted);">${escapeHtml(dateStr)}</small>` : ""}
        </li>
      `;
    })
    .join("");

  container.innerHTML = `
    <div>
      <h4>Mes derniers résultats</h4>
      <ul>${itemsHtml}</ul>
    </div>
  `;
}

/* ==========================================================================
   6. CALCULATEUR SANITAIRE & AUTHENTIFICATION
   ========================================================================== */

function handleCalculate() {
  const formulaEl = document.getElementById("formula");
  const numEl = document.getElementById("num");
  const denEl = document.getElementById("den");
  const resultEl = document.getElementById("calcResult");
  if (!formulaEl || !numEl || !denEl || !resultEl) return;

  const formula = formulaEl.value;
  const a = Number.parseFloat(numEl.value);
  const b = Number.parseFloat(denEl.value);

  if (Number.isNaN(a) || Number.isNaN(b) || b === 0) {
    resultEl.innerHTML = `<strong>Vérification :</strong> saisissez deux nombres valides avec un dénominateur différent de zéro.`;
    return;
  }

  let value = 0;
  let label = "";
  let unit = "";
  let formulaText = "";

  switch (formula) {
    case "incidence":
      value = (a / b) * 1000;
      label = "Incidence";
      unit = "pour 1 000";
      formulaText = "(Nouveaux cas / Population exposée) × 1 000";
      break;
    case "lethality":
      value = (a / b) * 100;
      label = "Létalité";
      unit = "%";
      formulaText = "(Décès liés à la maladie / Cas confirmés) × 100";
      break;
    case "infant_mortality":
      value = (a / b) * 1000;
      label = "Mortalité infantile";
      unit = "pour 1 000 NV";
      formulaText = "(Décès < 1 an / Naissances vivantes) × 1 000";
      break;
    case "dropout_rate":
      value = ((a - b) / a) * 100;
      label = "Taux d'abandon vaccinal";
      unit = "%";
      formulaText = "((Dose 1 − Dernière dose) / Dose 1) × 100";
      break;
    case "coverage":
    default:
      value = (a / b) * 100;
      label = "Couverture vaccinale";
      unit = "%";
      formulaText = "(Personnes vaccinées / Population cible) × 100";
      break;
  }

  const formatted = Number.isFinite(value) ? value.toFixed(2) : "—";
  resultEl.innerHTML = `
    <div><strong>${escapeHtml(label)} :</strong> ${escapeHtml(formatted)} ${escapeHtml(unit)}</div>
    <small style="display:block;margin-top:4px;color:var(--muted);">Formule : ${escapeHtml(formulaText)}</small>
  `;
}

async function showLoggedInView(user) {
  const loginView = document.getElementById("loginView");
  const appView = document.getElementById("appView");
  const displayNameEl = document.getElementById("userDisplayName");
  const roleLabelEl = document.getElementById("roleLabel");
  const syncLabelEl = document.getElementById("syncLabel");
  const drawerUserNameEl = document.getElementById("drawerUserName");
  const drawerUserRoleEl = document.getElementById("drawerUserRole");

  if (loginView) loginView.classList.add("hidden");
  if (appView) appView.classList.remove("hidden");

  const metaName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    (user?.email ? user.email.split("@")[0] : "Apprenant");
  const role = user?.user_metadata?.role || "Apprenant";

  if (displayNameEl) displayNameEl.textContent = metaName;
  if (roleLabelEl) roleLabelEl.textContent = `Rôle : ${role}`;
  if (syncLabelEl) syncLabelEl.textContent = "Connecté à Mon Sage Compagnon";
  if (drawerUserNameEl) drawerUserNameEl.textContent = metaName;
  if (drawerUserRoleEl) drawerUserRoleEl.textContent = `Rôle : ${role}`;

  await loadLearningModules();
  await loadExams();
  await loadMyResults();
}

function showLoginView() {
  closeDrawer();
  const loginView = document.getElementById("loginView");
  const appView = document.getElementById("appView");
  if (appView) appView.classList.add("hidden");
  if (loginView) loginView.classList.remove("hidden");
}

document.addEventListener("DOMContentLoaded", async () => {
  updateNetworkBadge();
  updateVisitedCounter();

  window.addEventListener("online", updateNetworkBadge);
  window.addEventListener("offline", updateNetworkBadge);

  const calcBtn = document.getElementById("calculate");
  if (calcBtn) {
    calcBtn.addEventListener("click", handleCalculate);
  }

  const closeDialogBtn = document.getElementById("closeDialog");
  if (closeDialogBtn) {
    closeDialogBtn.addEventListener("click", closeModuleDialog);
  }

  const loginForm = document.getElementById("loginForm");
  const loginError = document.getElementById("loginError");

  function showLoginError(message) {
    if (!loginError) return;
    loginError.textContent = message;
    loginError.classList.remove("hidden");
  }

  let client = null;
  try {
    client = createSupabaseClient();
  } catch (err) {
    showLoginError(err.message);
  }

  const performLogout = async () => {
    if (client) {
      await client.auth.signOut();
    }
    showLoginView();
  };

  initDrawerControls(performLogout);

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (loginError) {
        loginError.classList.add("hidden");
        loginError.textContent = "";
      }

      try {
        client = createSupabaseClient();
      } catch (err) {
        showLoginError(err.message);
        return;
      }

      const email = document.getElementById("loginEmail")?.value.trim() || "";
      const password = document.getElementById("loginPassword")?.value || "";

      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) {
        showLoginError(error.message || "Identifiants invalides.");
        return;
      }

      if (data?.user) {
        await showLoggedInView(data.user);
      }
    });
  }

  const logoutBtn = document.getElementById("logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", performLogout);
  }

  if (client) {
    const {
      data: { session }
    } = await client.auth.getSession();

    if (session?.user) {
      await showLoggedInView(session.user);
    } else {
      showLoginView();
    }

    client.auth.onAuthStateChange(async (_event, nextSession) => {
      if (nextSession?.user) {
        await showLoggedInView(nextSession.user);
      } else {
        showLoginView();
      }
    });
  } else {
    showLoginView();
  }
});
