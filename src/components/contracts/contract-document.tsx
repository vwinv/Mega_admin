import type { ReactNode } from "react";
import {
  formatAmountXof,
  formatContractDate,
} from "@/lib/contracts";

export const MEGA_SIGNATURE_SRC = "/assets/signature.PNG";

export type ContractDocumentData = {
  reference: string;
  title: string;
  partyName: string | null;
  partyLegalForm: string | null;
  partyAddress: string | null;
  partyRccm: string | null;
  partyNinea: string | null;
  partyCni?: string | null;
  partyRepresentative: string | null;
  partyPhone: string | null;
  partyEmail: string | null;
  objectDescription: string | null;
  referenceDocs: string | null;
  amount: number | null;
  startDate: Date | string | null;
  endDate: Date | string | null;
  validationDays: number | null;
  signedAt: Date | string | null;
  clientSignerName: string | null;
  clientSignatureData: string | null;
  signatureMethod: "NONE" | "PHYSICAL" | "ELECTRONIC";
  status: string;
};

type ContractDocumentProps = {
  contract: ContractDocumentData;
  showMegaSignature?: boolean;
};

function ArticleTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mt-10 text-[15px] font-bold tracking-wide uppercase">
      {children}
    </h2>
  );
}

function SubTitle({ children }: { children: ReactNode }) {
  return <h3 className="mt-5 text-sm font-semibold">{children}</h3>;
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function ContractDocument({
  contract,
  showMegaSignature = true,
}: ContractDocumentProps) {
  const clientSigned =
    contract.signatureMethod !== "NONE" && Boolean(contract.signedAt);
  const isIndividual =
    contract.partyLegalForm === "Personne physique" || Boolean(contract.partyCni);
  const amount = contract.amount;
  const deposit =
    amount != null && Number.isFinite(amount)
      ? Math.round(amount * 0.4)
      : null;
  const validationLabel = contract.validationDays
    ? `${contract.validationDays}`
    : "7/14";

  return (
    <article className="bg-white text-[var(--ink)] text-[13px] leading-relaxed">
      <header className="pb-6">
        <div className="flex items-start justify-between gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/imagevertical.png"
            alt="MEGA"
            className="h-10 w-auto object-contain"
          />
          <p className="text-right text-xs text-[var(--muted)]">
            Réf. {contract.reference}
          </p>
        </div>
        <h1 className="mt-6 text-center text-base font-extrabold tracking-tight sm:text-lg">
          CONTRAT DE PRESTATION DE SERVICES NUMÉRIQUES
          <br />
          ET DE DÉVELOPPEMENT INFORMATIQUE
        </h1>
      </header>

      <section className="mt-6 space-y-3">
        <p className="font-bold uppercase tracking-wide">
          Entre les soussignés
        </p>
        <p>
          La société <strong>MEGA SARL</strong>, au capital de 3 000 000 FCFA
          trois millions de francs CFA, inscrite au registre du commerce sous
          le numéro <strong>SN DKR 2026 B 13630</strong> dont le siège est sis
          à Ouakam, espace mamelles lot 28/A.
        </p>
        <p>
          Représentée par :{" "}
          <strong>Madame Ndeye Aminata Sow</strong> en qualité de dirigeant.
        </p>
        <p>
          Ci-après dénommée « <strong>MEGA</strong> »,
          <br />
          D&apos;une part,
        </p>
        <p className="font-semibold">ET</p>
        <div className="space-y-1">
          <p>
            <strong>
              {contract.partyName || "[Dénomination sociale / Nom du Client]"}
            </strong>
          </p>
          {isIndividual ? (
            <>
              <p>
                Demeurant à {contract.partyAddress || "[Adresse]"}.
              </p>
              <p>
                Pièce d&apos;identité : {contract.partyCni || "[N° CNI]"}.
              </p>
            </>
          ) : (
            <>
              {contract.partyLegalForm ? (
                <p>Forme juridique : {contract.partyLegalForm}.</p>
              ) : null}
              <p>
                Siège social / Adresse :{" "}
                {contract.partyAddress || "[Adresse]"}.
              </p>
              {contract.partyRccm ? <p>RCCM : {contract.partyRccm}.</p> : null}
              {contract.partyNinea ? (
                <p>NINEA : {contract.partyNinea}.</p>
              ) : null}
              {contract.partyRepresentative ? (
                <p>
                  Représenté(e) par : {contract.partyRepresentative}.
                </p>
              ) : null}
            </>
          )}
          {contract.partyPhone ? (
            <p>Téléphone : {contract.partyPhone}</p>
          ) : null}
          {contract.partyEmail ? <p>E-mail : {contract.partyEmail}</p> : null}
        </div>
        <p>
          Ci-après dénommé(e) « <strong>le Client</strong> »,
          <br />
          D&apos;autre part,
        </p>
        <p>
          MEGA et le Client étant individuellement désignés « la Partie » et
          collectivement « les Parties ».
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <p className="font-bold uppercase tracking-wide">Préambule</p>
        <p>
          MEGA accompagne les entreprises et professionnels dans leur
          transformation numérique à travers la conception et le développement
          de sites internet, applications, plateformes, logiciels, solutions
          digitales et solutions intégrant des technologies d&apos;intelligence
          artificielle.
        </p>
        <p>
          Dans le cadre de son activité, MEGA propose également des prestations
          de conseil, d&apos;accompagnement, de formation, d&apos;intégration
          technique et de maintenance.
        </p>
        <p>
          Le Client souhaite confier à MEGA la réalisation d&apos;une solution
          numérique dont les caractéristiques, fonctionnalités, délais et
          conditions financières sont définis dans le devis, cahier des
          charges, proposition commerciale ou bon de commande accepté par le
          Client
          {contract.referenceDocs ? (
            <>
              {" "}
              (<span className="font-medium">{contract.referenceDocs}</span>)
            </>
          ) : null}
          .
        </p>
        {contract.objectDescription ? (
          <p className="whitespace-pre-wrap">{contract.objectDescription}</p>
        ) : null}
        <p>
          Les Parties souhaitent ainsi définir leurs droits et obligations
          respectifs ainsi que les conditions techniques, financières et
          juridiques de leur collaboration.
        </p>
        <p>Il a donc été convenu ce qui suit :</p>
      </section>

      <ArticleTitle>
        Article 1 – Objet et périmètre de la prestation
      </ArticleTitle>
      <SubTitle>1.1. Objet</SubTitle>
      <p className="mt-2">
        Le présent contrat a pour objet de définir les conditions dans
        lesquelles MEGA réalise pour le Client des prestations de conception,
        développement, intégration, déploiement, accompagnement et/ou
        maintenance d&apos;une solution numérique.
      </p>
      <p className="mt-2">
        Selon la nature du projet, les prestations peuvent notamment porter
        sur :
      </p>
      <BulletList
        items={[
          "un site internet ;",
          "une application web ou mobile ;",
          "une plateforme digitale ;",
          "un logiciel ;",
          "une solution intégrant de l'intelligence artificielle ;",
          "l'intégration d'API ;",
          "l'intégration de solutions de paiement ;",
          "la mise en place de services cloud ;",
          "des prestations de conseil ;",
          "des formations ;",
          "des prestations de maintenance et d'assistance.",
        ]}
      />

      <SubTitle>1.2. Documents contractuels</SubTitle>
      <p className="mt-2">
        Le périmètre exact de la prestation est défini dans le devis, cahier
        des charges, proposition commerciale ou bon de commande accepté par le
        Client.
      </p>
      <p className="mt-2">
        Ces documents précisent notamment, selon les besoins du projet :
      </p>
      <BulletList
        items={[
          "les fonctionnalités à développer ;",
          "les éléments graphiques ;",
          "les prestations incluses ;",
          "les prestations exclues ;",
          "les délais prévisionnels ;",
          "le prix ;",
          "les modalités de paiement ;",
          "les éventuelles prestations complémentaires.",
        ]}
      />
      <p className="mt-2">
        En cas de contradiction, les dispositions particulières du devis ou du
        cahier des charges prévalent pour les éléments techniques et financiers
        spécifiques au projet.
      </p>

      <SubTitle>1.3. Modification du périmètre</SubTitle>
      <p className="mt-2">
        Toute demande du Client entraînant notamment :
      </p>
      <BulletList
        items={[
          "l'ajout de fonctionnalités ;",
          "la modification substantielle d'une fonctionnalité existante ;",
          "la modification de l'architecture ;",
          "l'ajout d'une intégration ;",
          "l'ajout d'une API ou d'un service externe ;",
          "une évolution importante du design ;",
          "ou toute autre prestation non prévue initialement,",
        ]}
      />
      <p className="mt-2">pourra faire l&apos;objet d&apos;un devis complémentaire.</p>
      <p className="mt-2">
        MEGA n&apos;est pas tenue d&apos;exécuter gratuitement des prestations
        qui ne figurent pas dans le périmètre initial convenu entre les
        Parties.
      </p>

      <ArticleTitle>Article 2 – Obligations des parties</ArticleTitle>
      <SubTitle>2.1. Obligations de MEGA</SubTitle>
      <p className="mt-2">MEGA s&apos;engage à :</p>
      <BulletList
        items={[
          "réaliser les prestations prévues dans le périmètre convenu ;",
          "mettre en œuvre les compétences et moyens techniques nécessaires à la réalisation du projet ;",
          "respecter, dans la mesure du possible, le calendrier convenu avec le Client ;",
          "informer le Client de toute difficulté technique importante susceptible d'affecter le projet ;",
          "procéder à la livraison des éléments prévus au contrat ;",
          "assurer la confidentialité des informations communiquées par le Client ;",
          "remettre au Client les éléments dont les droits d'utilisation lui reviennent conformément au présent contrat.",
        ]}
      />
      <p className="mt-2">
        MEGA est tenue d&apos;une obligation de moyens, sauf engagement
        spécifique contraire expressément prévu dans le devis ou le cahier des
        charges.
      </p>

      <SubTitle>2.2. Obligations du Client</SubTitle>
      <p className="mt-2">Le Client s&apos;engage à :</p>
      <BulletList
        items={[
          "fournir à MEGA toutes les informations nécessaires à la réalisation du projet ;",
          "fournir les textes, images, logos, documents, données et autres contenus nécessaires ;",
          "garantir qu'il dispose des droits nécessaires sur les éléments transmis à MEGA ;",
          "fournir les accès nécessaires aux différents services utilisés dans le cadre du projet ;",
          "fournir dans les délais les validations nécessaires ;",
          "désigner un interlocuteur habilité à échanger avec MEGA ;",
          "régler les sommes dues dans les délais convenus ;",
          "respecter les conditions d'utilisation des services tiers utilisés dans le cadre du projet.",
        ]}
      />

      <SubTitle>2.3. Retard imputable au Client</SubTitle>
      <p className="mt-2">
        Tout retard imputable au Client dans la transmission des informations,
        contenus, accès, validations ou éléments nécessaires à la réalisation
        du projet pourra entraîner un report du calendrier de livraison.
      </p>
      <p className="mt-2">
        MEGA ne pourra être tenue responsable des conséquences d&apos;un retard
        directement causé par le Client ou par un prestataire tiers relevant du
        Client.
      </p>

      <ArticleTitle>
        Article 3 – Propriété intellectuelle et droits d&apos;utilisation
      </ArticleTitle>
      <SubTitle>3.1. Développements spécifiques</SubTitle>
      <p className="mt-2">
        Sous réserve du paiement intégral du prix convenu, le Client bénéficie
        des droits d&apos;exploitation sur les éléments spécifiquement
        développés pour lui dans le cadre du projet.
      </p>
      <p className="mt-2">
        Le code source correspondant aux développements spécifiques réalisés
        pour le Client lui sera remis.
      </p>
      <p className="mt-2">
        Cette remise pourra être effectuée par dépôt du code sur le compte
        GitHub du Client ou sur tout autre dépôt convenu entre les Parties.
      </p>

      <SubTitle>3.2. Compte GitHub du Client</SubTitle>
      <p className="mt-2">
        Le Client s&apos;engage à créer et fournir à MEGA un compte GitHub
        destiné au projet lorsque cela est nécessaire.
      </p>
      <p className="mt-2">
        Le compte GitHub reste la propriété du Client.
      </p>
      <p className="mt-2">
        MEGA pourra y déposer le code source et les éléments techniques
        nécessaires à la réalisation du projet.
      </p>
      <p className="mt-2">
        Le Client est responsable de la conservation de ses identifiants et de
        la sécurité de son compte.
      </p>

      <SubTitle>3.3. Technologies et outils préexistants de MEGA</SubTitle>
      <p className="mt-2">
        La remise du code source ne constitue pas une cession des technologies,
        outils, bibliothèques, frameworks, modules, composants, scripts
        génériques, méthodes, savoir-faire, architectures ou solutions
        préexistantes appartenant à MEGA.
      </p>
      <p className="mt-2">
        Ces éléments restent la propriété de MEGA ou de leurs titulaires
        respectifs.
      </p>
      <p className="mt-2">
        Lorsqu&apos;ils sont intégrés dans la solution du Client, celui-ci
        bénéficie du droit de les utiliser dans la mesure nécessaire au
        fonctionnement de la solution livrée, sous réserve des licences
        applicables.
      </p>

      <SubTitle>3.4. Composants appartenant à des tiers</SubTitle>
      <p className="mt-2">
        Les logiciels, bibliothèques, API, plugins, frameworks et autres
        composants appartenant à des tiers restent soumis à leurs propres
        licences et conditions d&apos;utilisation.
      </p>
      <p className="mt-2">
        MEGA ne peut transférer au Client des droits qu&apos;elle ne détient
        pas elle-même.
      </p>
      <p className="mt-2">
        Le Client s&apos;engage à respecter les conditions d&apos;utilisation
        applicables aux services et composants tiers utilisés dans le cadre du
        projet.
      </p>

      <ArticleTitle>
        Article 4 – Mention de MEGA et communication du projet
      </ArticleTitle>
      <SubTitle>4.1. Mention de crédit de MEGA</SubTitle>
      <p className="mt-2">
        Sauf accord contraire écrit entre les Parties, le site ou la solution
        pourra comporter une mention telle que :
      </p>
      <p className="mt-2">« Développé par MEGA »</p>
      <p>ou</p>
      <p>« Conception &amp; développement : MEGA »</p>
      <p className="mt-2">
        Cette mention constitue uniquement une mention de crédit du
        prestataire.
      </p>
      <p className="mt-2">
        Elle ne signifie pas que MEGA revendique la propriété du site, de son
        contenu ou des développements spécifiquement réalisés pour le Client
        dont les droits d&apos;utilisation lui sont accordés conformément au
        présent contrat.
      </p>
      <p className="mt-2">
        Le Client pourra demander le retrait de cette mention dans le cadre
        d&apos;un accord spécifique écrit avec MEGA.
      </p>

      <SubTitle>4.2. Portfolio et communication</SubTitle>
      <p className="mt-2">
        Sauf opposition écrite du Client motivée par le caractère confidentiel
        du projet, le Client autorise MEGA à mentionner la réalisation parmi
        ses références commerciales et professionnelles.
      </p>
      <p className="mt-2">MEGA pourra notamment :</p>
      <BulletList
        items={[
          "présenter le projet dans son portfolio ;",
          "publier des captures d'écran ;",
          "présenter certaines fonctionnalités ;",
          "mentionner le nom et le logo du Client ;",
          "présenter le projet sur son site internet et ses réseaux sociaux ;",
          "utiliser le projet comme référence commerciale.",
        ]}
      />
      <p className="mt-2">
        MEGA s&apos;engage toutefois à ne pas divulguer les informations
        confidentielles du Client ni les informations dont la publication
        pourrait porter atteinte à ses intérêts légitimes.
      </p>
      <p className="mt-2">
        Lorsque le projet présente un caractère confidentiel, les Parties
        pourront convenir par écrit de restrictions particulières concernant sa
        communication.
      </p>

      <ArticleTitle>
        Article 5 – Hébergement, services tiers, paiements et intelligence
        artificielle
      </ArticleTitle>
      <SubTitle>5.1. Hébergement</SubTitle>
      <p className="mt-2">
        Sauf stipulation contraire dans le devis, l&apos;hébergement de la
        solution est souscrit au nom du Client et à ses frais.
      </p>
      <p className="mt-2">Le Client demeure responsable :</p>
      <BulletList
        items={[
          "du paiement de l'hébergement ;",
          "du renouvellement de l'abonnement ;",
          "du nom de domaine ;",
          "des services cloud ;",
          "des certificats ;",
          "des services techniques souscrits auprès de tiers.",
        ]}
      />
      <p className="mt-2">
        MEGA peut conseiller le Client dans le choix de son hébergeur.
      </p>

      <SubTitle>5.2. Gestion technique de l&apos;hébergement</SubTitle>
      <p className="mt-2">
        Le Client peut demander à MEGA de prendre en charge la gestion
        technique de son hébergement.
      </p>
      <p className="mt-2">
        Cette prestation peut comprendre, selon les besoins convenus :
      </p>
      <BulletList
        items={[
          "la configuration ;",
          "la surveillance technique ;",
          "les interventions techniques ;",
          "la gestion des déploiements ;",
          "les opérations de maintenance liées à l'hébergement.",
        ]}
      />
      <p className="mt-2">
        Sauf indication contraire dans le devis, cette prestation n&apos;est
        pas comprise dans le prix initial du projet et fera l&apos;objet
        d&apos;une facturation distincte.
      </p>

      <SubTitle>5.3. Solutions et API de paiement</SubTitle>
      <p className="mt-2">
        Lorsque la solution nécessite l&apos;intégration d&apos;une solution de
        paiement, les comptes auprès des prestataires de paiement sont ouverts
        au nom du Client.
      </p>
      <p className="mt-2">
        Le Client demeure propriétaire et responsable de ses comptes de
        paiement.
      </p>
      <p className="mt-2">Il assume notamment :</p>
      <BulletList
        items={[
          "les frais et commissions des prestataires de paiement ;",
          "les obligations contractuelles liées à ces prestataires ;",
          "les opérations financières effectuées via ces comptes ;",
          "la conservation de ses identifiants et moyens d'accès.",
        ]}
      />
      <p className="mt-2">
        MEGA intervient uniquement pour l&apos;intégration technique de la
        solution de paiement prévue dans le périmètre du projet.
      </p>
      <p className="mt-2">
        MEGA ne saurait être responsable d&apos;une interruption, d&apos;un
        refus de transaction ou d&apos;une défaillance provenant du
        prestataire de paiement.
      </p>

      <SubTitle>5.4. Services et API tiers</SubTitle>
      <p className="mt-2">
        Lorsque le fonctionnement de la solution nécessite l&apos;utilisation
        de services tiers, notamment des API, services cloud ou services
        d&apos;intelligence artificielle, ceux-ci peuvent être souscrits
        directement par le Client.
      </p>
      <p className="mt-2">
        Les frais liés à ces services restent à la charge du Client, sauf
        lorsqu&apos;ils sont expressément inclus dans le devis de MEGA.
      </p>
      <p className="mt-2">
        Les conditions d&apos;utilisation, tarifs, limites et disponibilités
        de ces services sont déterminés par leurs fournisseurs respectifs.
      </p>

      <SubTitle>5.5. Intelligence artificielle</SubTitle>
      <p className="mt-2">
        Lorsque la solution développée utilise des technologies
        d&apos;intelligence artificielle, le Client reconnaît que certaines
        fonctionnalités peuvent dépendre de services fournis par des
        prestataires tiers.
      </p>
      <p className="mt-2">
        Les performances, disponibilités, tarifs ou fonctionnalités de ces
        services peuvent évoluer indépendamment de MEGA.
      </p>
      <p className="mt-2">
        Toute évolution importante d&apos;un service tiers entraînant une
        intervention supplémentaire de MEGA pourra faire l&apos;objet
        d&apos;une facturation complémentaire.
      </p>
      <p className="mt-2">
        Le Client demeure responsable de l&apos;usage qu&apos;il fait des
        fonctionnalités d&apos;intelligence artificielle mises à sa
        disposition, sous réserve des obligations légales applicables à MEGA.
      </p>

      <ArticleTitle>
        Article 6 – Conditions financières, paiement et suspension des services
      </ArticleTitle>
      <SubTitle>6.1. Prix et avance</SubTitle>
      <p className="mt-2">
        Le montant total de la prestation est fixé à{" "}
        <strong>{formatAmountXof(amount)}</strong>, conformément au devis
        accepté par le Client, lequel peut être annexé au présent contrat
        {contract.title ? (
          <>
            {" "}
            (<span className="font-medium">{contract.title}</span>)
          </>
        ) : null}
        .
      </p>
      <p className="mt-2">
        Le Client s&apos;engage à régler le prix de la prestation par tranches
        successives de cent mille (100 000) FCFA, jusqu&apos;au paiement
        intégral du montant convenu. La dernière tranche pourra être ajustée
        au solde restant dû.
      </p>
      <p className="mt-2">
        Le démarrage effectif du projet est conditionné au versement
        d&apos;un montant cumulé correspondant à au moins quarante pour cent
        (40 %) du prix total de la prestation
        {deposit != null ? (
          <>
            {" "}
            soit <strong>{formatAmountXof(deposit)}</strong>
          </>
        ) : null}
        . MEGA n&apos;est pas tenue de commencer les travaux tant que ce seuil
        n&apos;a pas été atteint.
      </p>
      <p className="mt-2">
        Les sommes versées avant le démarrage sont imputées sur le prix total.
      </p>

      <SubTitle>6.2. Caractère non remboursable de l&apos;avance</SubTitle>
      <p className="mt-2">
        L&apos;avance versée par le Client est destinée notamment à permettre
        le démarrage du projet, la mobilisation des ressources humaines et
        techniques et l&apos;engagement des premières prestations.
      </p>
      <p className="mt-2">
        En conséquence, l&apos;avance n&apos;est pas remboursable lorsque le
        Client décide unilatéralement d&apos;abandonner ou de ne pas
        poursuivre le projet après son démarrage, sauf accord contraire écrit
        des Parties ou disposition légale impérative contraire.
      </p>
      <p className="mt-2">
        Lorsque l&apos;abandon intervient après la réalisation de
        prestations dont la valeur dépasse le montant de l&apos;avance, MEGA
        pourra réclamer le paiement des prestations effectivement réalisées et
        des sommes engagées conformément au devis et au présent contrat.
      </p>

      <SubTitle>6.3. Paiement du solde</SubTitle>
      <p className="mt-2">
        Le paiement est effectué progressivement conformément à
        l&apos;article 6.1. Le Client reste tenu de régler l&apos;intégralité
        du prix convenu, y compris le solde restant dû, avant la livraison
        définitive des éléments visés à l&apos;article 7.1.
      </p>
      <p className="mt-2">
        MEGA peut communiquer au Client l&apos;état d&apos;avancement du
        projet et les éléments nécessaires aux démonstrations et validations
        intermédiaires. La présentation d&apos;une version de démonstration ne
        constitue pas une livraison définitive et ne rend pas exigible une
        remise complète du code source avant paiement intégral.
      </p>
      <p className="mt-2">
        Un délai différent peut être convenu entre les Parties par écrit.
      </p>

      <SubTitle>6.4. Retard de paiement</SubTitle>
      <p className="mt-2">
        En cas de retard de paiement, MEGA adressera au Client une notification
        ou une mise en demeure lui demandant de régulariser sa situation.
      </p>
      <p className="mt-2">
        À défaut de régularisation dans le délai indiqué dans la mise en
        demeure, MEGA pourra suspendre les prestations restant à effectuer.
      </p>
      <p className="mt-2">
        Lorsque MEGA assure également l&apos;hébergement ou
        l&apos;administration technique de la solution, elle pourra, dans les
        limites permises par la loi et après mise en demeure, suspendre
        temporairement les services techniques qu&apos;elle fournit, y compris
        lorsque la solution est déjà en production.
      </p>
      <p className="mt-2">
        La suspension sera levée après régularisation des sommes dues, sous
        réserve du paiement des éventuels frais raisonnablement engagés pour
        la remise en service.
      </p>

      <SubTitle>6.5. Hébergement indépendant du Client</SubTitle>
      <p className="mt-2">
        Lorsque l&apos;hébergement est souscrit directement par le Client
        auprès d&apos;un prestataire tiers et que MEGA n&apos;en assure pas la
        gestion, MEGA ne pourra pas interrompre directement l&apos;hébergement
        du Client.
      </p>
      <p className="mt-2">
        Dans cette situation, les conséquences d&apos;un défaut de paiement
        envers MEGA seront traitées conformément aux dispositions du présent
        contrat, notamment par la suspension des prestations de MEGA et des
        services qu&apos;elle contrôle effectivement.
      </p>

      <ArticleTitle>
        Article 7 – Livraison, validation et maintenance
      </ArticleTitle>
      <SubTitle>7.1. Livraison</SubTitle>
      <p className="mt-2">
        Pendant le développement, MEGA peut organiser des séances de
        présentation, de démonstration et de validation intermédiaire afin de
        permettre au Client de suivre l&apos;avancement du projet et de
        formuler ses observations. La livraison définitive intervient
        uniquement après paiement intégral du prix convenu.
      </p>
      <p className="mt-2">
        La livraison définitive comprend les éléments expressément prévus au
        contrat ou au devis accepté, notamment, selon le périmètre du projet,
        le code source, la documentation technique et les fichiers ou accès
        nécessaires. Sous réserve des droits de tiers et des éléments
        préexistants de MEGA, les droits d&apos;exploitation sur les
        développements spécifiques sont transférés au Client après paiement
        intégral, conformément à l&apos;article 3.
      </p>

      <SubTitle>7.2. Validation et recette</SubTitle>
      <p className="mt-2">
        Après la livraison définitive, le Client dispose d&apos;un délai de{" "}
        <strong>{validationLabel}</strong> jours pour vérifier la conformité
        de la solution avec le périmètre convenu.
      </p>
      <p className="mt-2">
        Les éventuelles anomalies correspondant à des fonctionnalités
        expressément prévues au cahier des charges doivent être signalées à
        MEGA dans ce délai.
      </p>
      <p className="mt-2">
        À défaut d&apos;observations motivées dans le délai prévu, la
        livraison pourra être considérée comme acceptée.
      </p>

      <SubTitle>7.3. Anomalies et nouvelles demandes</SubTitle>
      <p className="mt-2">
        Une anomalie correspond à un dysfonctionnement d&apos;une
        fonctionnalité expressément prévue dans le périmètre convenu.
      </p>
      <p className="mt-2">
        Les demandes correspondant à de nouvelles fonctionnalités ou à des
        modifications du périmètre initial ne constituent pas des anomalies et
        pourront faire l&apos;objet d&apos;une facturation supplémentaire.
      </p>

      <SubTitle>7.4. Maintenance et évolutions</SubTitle>
      <p className="mt-2">
        Sauf mention contraire dans le devis, la maintenance permanente de la
        solution n&apos;est pas comprise dans le prix initial.
      </p>
      <p className="mt-2">
        Peuvent notamment faire l&apos;objet d&apos;une prestation
        supplémentaire :
      </p>
      <BulletList
        items={[
          "les nouvelles fonctionnalités ;",
          "les modifications importantes ;",
          "les évolutions graphiques ;",
          "les changements d'architecture ;",
          "les interventions liées à des services tiers ;",
          "la maintenance corrective au-delà de la période éventuellement prévue ;",
          "la maintenance préventive ;",
          "l'administration de l'hébergement.",
        ]}
      />
      <p className="mt-2">
        Les conditions de maintenance peuvent faire l&apos;objet d&apos;un
        contrat ou d&apos;un devis séparé.
      </p>

      <ArticleTitle>
        Article 8 – Confidentialité, données personnelles et responsabilité
      </ArticleTitle>
      <SubTitle>8.1. Confidentialité</SubTitle>
      <p className="mt-2">
        Chaque Partie s&apos;engage à conserver confidentielles les
        informations techniques, commerciales, financières, stratégiques ou
        professionnelles auxquelles elle pourrait avoir accès dans le cadre du
        présent contrat.
      </p>
      <p className="mt-2">
        Cette obligation demeure applicable pendant toute la durée du contrat
        et pendant une période de trois (3) ans après sa cessation.
      </p>
      <p className="mt-2">
        Ne sont pas considérées comme confidentielles les informations qui :
      </p>
      <BulletList
        items={[
          "sont déjà publiques ;",
          "deviennent publiques sans violation du présent contrat ;",
          "étaient légalement connues avant leur communication ;",
          "doivent être communiquées en application d'une obligation légale.",
        ]}
      />

      <SubTitle>8.2. Données à caractère personnel</SubTitle>
      <p className="mt-2">
        Lorsque le projet implique le traitement de données à caractère
        personnel, les Parties s&apos;engagent à respecter les dispositions
        légales et réglementaires applicables.
      </p>
      <p className="mt-2">
        Le Client demeure responsable de la licéité des données qu&apos;il
        fournit ou fait traiter dans le cadre de la solution.
      </p>
      <p className="mt-2">
        Lorsque MEGA intervient pour le compte du Client dans le traitement de
        données, les responsabilités respectives des Parties pourront être
        précisées dans un document complémentaire relatif à la protection des
        données.
      </p>

      <SubTitle>8.3. Responsabilité</SubTitle>
      <p className="mt-2">
        Chaque Partie est responsable de l&apos;exécution de ses propres
        obligations.
      </p>
      <p className="mt-2">
        MEGA ne pourra notamment être tenue responsable des dommages
        résultant :
      </p>
      <BulletList
        items={[
          "d'une mauvaise utilisation de la solution ;",
          "d'une modification de la solution par un tiers non autorisé ;",
          "d'une défaillance d'un hébergeur tiers ;",
          "d'une défaillance d'une API ou d'un prestataire tiers ;",
          "d'une interruption d'un service de paiement ;",
          "d'une interruption d'un service d'intelligence artificielle tiers ;",
          "des contenus fournis par le Client ;",
          "d'un défaut de sécurité provenant des comptes dont le Client conserve la gestion ;",
          "d'un cas de force majeure.",
        ]}
      />
      <p className="mt-2">
        Dans les limites autorisées par la loi, la responsabilité de MEGA ne
        pourra être engagée que pour les dommages directs, certains et prouvés
        résultant d&apos;un manquement qui lui est directement imputable.
      </p>

      <SubTitle>8.4. Force majeure</SubTitle>
      <p className="mt-2">
        Aucune Partie ne pourra être tenue responsable d&apos;un retard ou
        d&apos;une inexécution résultant d&apos;un événement indépendant de
        sa volonté répondant aux conditions de la force majeure prévues par la
        législation applicable.
      </p>
      <p className="mt-2">
        La Partie concernée devra informer l&apos;autre Partie dans les
        meilleurs délais.
      </p>

      <ArticleTitle>Article 9 – Durée et résiliation</ArticleTitle>
      <SubTitle>9.1. Durée</SubTitle>
      <p className="mt-2">
        Le présent contrat prend effet à compter de sa date de signature et
        demeure applicable pendant toute la durée du projet et, le cas
        échéant, pendant la durée des prestations complémentaires ou de
        maintenance convenues entre les Parties
        {contract.startDate || contract.endDate ? (
          <>
            {" "}
            (début : {formatContractDate(contract.startDate)}
            {contract.endDate
              ? ` — échéance : ${formatContractDate(contract.endDate)}`
              : ""}
            )
          </>
        ) : null}
        .
      </p>
      <p className="mt-2">
        Les clauses relatives notamment à la confidentialité, à la propriété
        intellectuelle, aux paiements et aux responsabilités continuent de
        produire leurs effets après la fin du contrat lorsque leur nature le
        justifie.
      </p>

      <SubTitle>9.2. Résiliation pour manquement</SubTitle>
      <p className="mt-2">
        En cas de manquement grave d&apos;une Partie à ses obligations,
        l&apos;autre Partie pourra demander la résiliation du contrat après
        mise en demeure restée sans effet dans un délai raisonnable.
      </p>

      <SubTitle>9.3. Abandon du projet par le Client</SubTitle>
      <p className="mt-2">
        En cas d&apos;abandon unilatéral du projet par le Client, les
        dispositions de l&apos;article 6 relatives à l&apos;avance restent
        applicables.
      </p>
      <p className="mt-2">
        Les prestations effectivement réalisées et les dépenses engagées par
        MEGA avant la résiliation restent dues conformément aux conditions
        contractuelles.
      </p>

      <SubTitle>9.4. Effets de la résiliation</SubTitle>
      <p className="mt-2">
        La résiliation du contrat ne remet pas en cause les sommes déjà dues à
        MEGA au titre des prestations réalisées, des dépenses engagées ou des
        services effectivement fournis avant la date de résiliation.
      </p>
      <p className="mt-2">
        Les obligations qui, par leur nature, doivent survivre à la
        résiliation continueront de produire leurs effets.
      </p>

      <ArticleTitle>
        Article 10 – Dispositions générales et règlement des litiges
      </ArticleTitle>
      <SubTitle>10.1. Indépendance des Parties</SubTitle>
      <p className="mt-2">
        Le présent contrat ne crée aucun lien de subordination entre les
        Parties.
      </p>
      <p className="mt-2">
        MEGA intervient en qualité de prestataire indépendant.
      </p>
      <p className="mt-2">
        Le présent contrat ne constitue ni un contrat de travail, ni une
        société commune, ni un mandat général.
      </p>

      <SubTitle>10.2. Cession</SubTitle>
      <p className="mt-2">
        Aucune Partie ne peut céder tout ou partie de ses droits et
        obligations issus du présent contrat à un tiers sans l&apos;accord
        préalable écrit de l&apos;autre Partie, sauf disposition légale
        contraire.
      </p>

      <SubTitle>10.3. Notifications</SubTitle>
      <p className="mt-2">
        Toute notification relative au présent contrat devra être effectuée
        par écrit, notamment par courrier électronique ou tout autre moyen
        permettant d&apos;établir sa réception.
      </p>
      <p className="mt-2">
        Les coordonnées utilisées seront celles indiquées dans le présent
        contrat ou communiquées ultérieurement par écrit.
      </p>

      <SubTitle>10.4. Intégralité de l&apos;accord</SubTitle>
      <p className="mt-2">
        Le présent contrat et ses annexes constituent l&apos;intégralité de
        l&apos;accord entre les Parties concernant son objet.
      </p>
      <p className="mt-2">
        Toute modification du présent contrat devra faire l&apos;objet
        d&apos;un avenant ou d&apos;un écrit accepté par les Parties.
      </p>

      <SubTitle>10.5. Règlement amiable des litiges</SubTitle>
      <p className="mt-2">
        En cas de différend relatif à l&apos;interprétation,
        l&apos;exécution ou la résiliation du présent contrat, les Parties
        s&apos;engagent à rechercher prioritairement une solution amiable.
      </p>
      <p className="mt-2">
        À défaut de règlement amiable, le différend sera soumis aux
        juridictions compétentes conformément à la législation applicable.
      </p>

      <SubTitle>10.6. Droit applicable</SubTitle>
      <p className="mt-2">
        Le présent contrat est soumis au droit sénégalais, sauf stipulation
        contraire expressément convenue entre les Parties.
      </p>

      <section className="mt-12">
        <p>
          Fait à Dakar
          {contract.signedAt
            ? `, le ${formatContractDate(contract.signedAt)}`
            : ", le [Date]"}
          .
        </p>

        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          <div>
            <p className="font-semibold uppercase tracking-wide">Pour MEGA</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Ndeye Aminata Sow — Dirigeante
            </p>
            {showMegaSignature ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={MEGA_SIGNATURE_SRC}
                alt="Signature MEGA"
                className="mt-4 h-20 w-auto max-w-full object-contain"
              />
            ) : (
              <div className="mt-6 h-20 border-b border-black/30" />
            )}
          </div>
          <div>
            <p className="font-semibold uppercase tracking-wide">
              Pour le Client
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {contract.clientSignerName ||
                contract.partyRepresentative ||
                contract.partyName ||
                "—"}
            </p>
            {clientSigned && contract.clientSignatureData ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={contract.clientSignatureData}
                alt="Signature client"
                className="mt-4 h-20 w-auto max-w-full object-contain"
              />
            ) : clientSigned ? (
              <p className="mt-6 text-sm italic text-[var(--muted)]">
                {contract.signatureMethod === "PHYSICAL"
                  ? "Signé physiquement"
                  : "Signé électroniquement"}
                {contract.signedAt
                  ? ` le ${formatContractDate(contract.signedAt)}`
                  : ""}
              </p>
            ) : (
              <div className="mt-6 h-20 border-b border-black/30" />
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
