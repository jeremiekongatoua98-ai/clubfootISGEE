"""Application Flask du site officiel ISGEE Football Club."""
from datetime import datetime, timedelta
from pathlib import Path
import os
import random
from uuid import uuid4
import random

from flask import Flask, flash, redirect, render_template, request, session, url_for, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import inspect, text


BASE_DIR = Path(__file__).resolve().parent


def load_local_env():
    """Charge les clés simples de .env sans ajouter de dépendance externe."""
    env_file = BASE_DIR / ".env"
    if not env_file.exists():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


load_local_env()

app = Flask(__name__)
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "local-demo-secret-change-before-deployment")
app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "sqlite:///isgee_demo.db")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db = SQLAlchemy(app)


class Candidature(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), nullable=False)
    telephone = db.Column(db.String(40), nullable=False)
    poste = db.Column(db.String(50), nullable=False)
    niveau = db.Column(db.String(100), nullable=False)
    message = db.Column(db.Text, default="")
    statut = db.Column(db.String(20), nullable=False, default="en_attente")
    cree_le = db.Column(db.DateTime, default=datetime.utcnow)
    refusee_le = db.Column(db.DateTime, nullable=True)


class Joueur(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(100), nullable=False)
    poste = db.Column(db.String(50), nullable=False)
    numero = db.Column(db.Integer, nullable=True)
    profil = db.Column(db.Text, default="")
    blesse = db.Column(db.Boolean, nullable=False, default=False)
    type_blessure = db.Column(db.String(120), default="")
    temps_recuperation = db.Column(db.String(80), default="")


class PerformanceJoueur(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    joueur_id = db.Column(db.Integer, db.ForeignKey("joueur.id"), nullable=False)
    contexte = db.Column(db.String(20), nullable=False, default="match")
    temps_jeu = db.Column(db.Integer, nullable=False, default=0)
    buts = db.Column(db.Integer, nullable=False, default=0)
    passes_decisives = db.Column(db.Integer, nullable=False, default=0)
    course_km = db.Column(db.Float, nullable=False, default=0.0)
    passes_reussies = db.Column(db.Integer, nullable=False, default=70)
    tirs_cadres = db.Column(db.Integer, nullable=False, default=0)
    duels_gagnes = db.Column(db.Integer, nullable=False, default=50)
    note_globale = db.Column(db.Integer, nullable=False, default=65)
    aptitude_pct = db.Column(db.Integer, nullable=False, default=75)
    cree_le = db.Column(db.DateTime, default=datetime.utcnow)


@app.before_request
def nettoyer_candidatures_refusees():
    limite = datetime.utcnow() - timedelta(days=3)
    anciennes = Candidature.query.filter(
        Candidature.statut == "refusee", Candidature.refusee_le <= limite
    )
    if anciennes.first():
        anciennes.delete(synchronize_session=False)
        db.session.commit()


class Evenement(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    titre = db.Column(db.String(120), nullable=False)
    type = db.Column(db.String(20), nullable=False)
    date_heure = db.Column(db.DateTime, nullable=False)
    lieu = db.Column(db.String(150), default="")
    description = db.Column(db.Text, default="")


class Coach(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(100), nullable=False, default="")
    profil = db.Column(db.Text, default="")
    photo = db.Column(db.String(180), default="images/coach-isgee.jpeg")


class Resultat(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    adversaire = db.Column(db.String(120), nullable=False)
    date_match = db.Column(db.Date, nullable=False)
    buts_isgee = db.Column(db.Integer, nullable=False)
    buts_adversaire = db.Column(db.Integer, nullable=False)
    competition = db.Column(db.String(150), default="")


def get_alternating_media():
    """Récupère les vidéos et images de static/videos et les alterne aléatoirement."""
    media_dir = BASE_DIR / "static" / "videos"
    if not media_dir.exists():
        return []
    video_exts = {".mp4", ".webm", ".mov"}
    image_exts = {".jpg", ".jpeg", ".png", ".webp"}
    videos = [f"videos/{p.name}" for p in media_dir.iterdir() if p.is_file() and p.suffix.lower() in video_exts]
    images = [f"videos/{p.name}" for p in media_dir.iterdir() if p.is_file() and p.suffix.lower() in image_exts]
    random.shuffle(videos)
    random.shuffle(images)

    items = []
    max_len = max(len(videos), len(images))
    for i in range(max_len):
        if i < len(videos):
            items.append({"type": "video", "src": videos[i]})
        if i < len(images):
            items.append({"type": "image", "src": images[i]})
    return items


def get_alternating_media():
    """Retourne les vidéos et images de static/videos mélangées et alternées."""
    media_dir = BASE_DIR / "static" / "videos"
    if not media_dir.exists():
        return []
    video_exts = {".mp4", ".webm", ".mov"}
    image_exts = {".jpg", ".jpeg", ".png", ".webp"}
    videos = [
        {"type": "video", "src": f"videos/{p.name}"}
        for p in media_dir.iterdir()
        if p.is_file() and p.suffix.lower() in video_exts
    ]
    images = [
        {"type": "image", "src": f"videos/{p.name}"}
        for p in media_dir.iterdir()
        if p.is_file() and p.suffix.lower() in image_exts
    ]
    random.shuffle(videos)
    random.shuffle(images)

    interleaved = []
    max_len = max(len(videos), len(images))
    for i in range(max_len):
        if i < len(videos):
            interleaved.append(videos[i])
        if i < len(images):
            interleaved.append(images[i])
    return interleaved


@app.get("/favicon.ico")
def favicon():
    return send_from_directory(app.static_folder, "images/favicon.ico", mimetype="image/x-icon")


@app.route("/")
def index():
    evenements = Evenement.query.order_by(Evenement.date_heure.asc()).all()
    inscrits_count = Candidature.query.filter_by(statut="acceptee").count()
    resultats = Resultat.query.order_by(Resultat.date_match.desc()).all()
    victoires_count = sum(r.buts_isgee > r.buts_adversaire for r in resultats)
    media_items = get_alternating_media()
    return render_template(
        "index.html",
        evenements=evenements,
        inscrits_count=inscrits_count,
        media_items=media_items,
        coach=db.session.get(Coach, 1),
        resultats=resultats,
        matchs_count=len(resultats),
        victoires_count=victoires_count,
    )


@app.post("/candidature")
def candidature():
    form = request.form
    required = [form.get(k, "").strip() for k in ("nom", "email", "telephone", "poste", "niveau")]
    if not all(required):
        flash("Merci de remplir tous les champs obligatoires.", "error")
        return redirect(url_for("index") + "#recrutement")
    dossier = Candidature(nom=required[0], email=required[1], telephone=required[2],
                           poste=required[3], niveau=required[4], message=form.get("message", "").strip())
    db.session.add(dossier)
    db.session.commit()
    session["candidature_id"] = dossier.id
    flash("Candidature reçue. Tu peux suivre la décision ici.", "success")
    return redirect(url_for("suivi_candidature"))


@app.get("/suivi-candidature")
def suivi_candidature():
    candidature_id = session.get("candidature_id")
    dossier = db.session.get(Candidature, candidature_id) if candidature_id else None
    return render_template("suivi.html", dossier=dossier)


def compute_fc25_stats(perf, joueur):
    """Calcule les 6 notes style FC25, la note globale et l'aptitude."""
    if not perf:
        aptitude = 0 if (joueur and joueur.blesse) else 75
        return {
            "VIT": 65, "TIR": 62, "PAS": 66, "DRI": 64, "DEF": 60, "PHY": 68,
            "OVR": 65, "aptitude": aptitude,
        }
    vit = min(99, max(35, int(45 + perf.course_km * 4.5 + (perf.temps_jeu / 90) * 10)))
    tir = min(99, max(35, int(48 + perf.buts * 14 + perf.tirs_cadres * 6)))
    pas = min(99, max(35, int(perf.passes_reussies * 0.78 + perf.passes_decisives * 8 + 12)))
    dri = min(99, max(35, int(50 + perf.passes_decisives * 7 + perf.tirs_cadres * 4 + perf.passes_reussies * 0.25)))
    defn = min(99, max(35, int(40 + perf.duels_gagnes * 0.55)))
    phy = min(99, max(35, int(42 + (perf.temps_jeu / 90) * 28 + perf.course_km * 2.5)))
    ovr = int(round((vit + tir + pas + dri + defn + phy) / 6))
    aptitude = 0 if (joueur and joueur.blesse) else min(100, max(20, int(ovr * 0.75 + (perf.temps_jeu / 90) * 25)))
    return {
        "VIT": vit, "TIR": tir, "PAS": pas, "DRI": dri, "DEF": defn, "PHY": phy,
        "OVR": ovr, "aptitude": aptitude,
    }


@app.route("/admin", methods=["GET", "POST"])
def admin():
    password = os.getenv("ADMIN_PASSWORD")
    if not password:
        return render_template("admin.html", unavailable=True, logged_in=False,
                               candidatures=[], joueurs=[])

    if request.method == "POST":
        action = request.form.get("action")
        if action == "login":
            if request.form.get("password") == password:
                session["admin"] = True
                return redirect(url_for("admin"))
            flash("Mot de passe incorrect.", "error")
        elif not session.get("admin"):
            flash("Connectez-vous pour accéder à l’administration.", "error")
        elif action == "decision":
            item = db.session.get(Candidature, request.form.get("id", type=int))
            decision = request.form.get("statut")
            if item and decision in {"en_attente", "acceptee", "refusee"}:
                if decision == "refusee" and item.statut != "refusee":
                    item.refusee_le = datetime.utcnow()
                elif decision != "refusee":
                    item.refusee_le = None
                item.statut = decision
                db.session.commit()
                flash("Décision mise à jour.", "success")
        elif action == "resultat":
            adversaire = request.form.get("adversaire", "").strip()[:120]
            try:
                date_match = datetime.strptime(request.form.get("date_match", ""), "%Y-%m-%d").date()
                buts_isgee = int(request.form.get("buts_isgee", ""))
                buts_adversaire = int(request.form.get("buts_adversaire", ""))
            except (ValueError, TypeError):
                date_match, buts_isgee, buts_adversaire = None, -1, -1
            if (not adversaire or not date_match or date_match > datetime.now().date()
                    or not 0 <= buts_isgee <= 99 or not 0 <= buts_adversaire <= 99):
                flash("Renseignez un adversaire, une date passée et deux scores valides.", "error")
            else:
                item_id = request.form.get("id", type=int)
                item = db.session.get(Resultat, item_id) if item_id else Resultat()
                if item is None:
                    flash("Résultat introuvable.", "error")
                else:
                    item.adversaire = adversaire
                    item.date_match = date_match
                    item.buts_isgee, item.buts_adversaire = buts_isgee, buts_adversaire
                    item.competition = request.form.get("competition", "").strip()[:150]
                    db.session.add(item)
                    db.session.commit()
                    flash("Score enregistré.", "success")
            return redirect(url_for("admin") + "#scores-matchs")
        elif action == "supprimer_resultat":
            item = db.session.get(Resultat, request.form.get("id", type=int))
            if item:
                db.session.delete(item)
                db.session.commit()
                flash("Résultat supprimé.", "success")
            return redirect(url_for("admin") + "#scores-matchs")
        elif action == "coach":
            nom = request.form.get("nom", "").strip()[:100]
            profil = request.form.get("profil", "").strip()
            photo = request.files.get("photo")
            extension = Path(photo.filename).suffix.lower() if photo and photo.filename else ""
            if not nom or (extension and extension not in {".jpg", ".jpeg", ".png", ".webp"}):
                flash("Indiquez un nom et choisissez une image JPG, PNG ou WebP.", "error")
            else:
                coach = db.session.get(Coach, 1) or Coach(id=1)
                coach.nom, coach.profil = nom, profil
                if extension:
                    folder = BASE_DIR / "static" / "images" / "coachs"
                    folder.mkdir(parents=True, exist_ok=True)
                    filename = f"{uuid4().hex}{extension}"
                    photo.save(folder / filename)
                    coach.photo = f"images/coachs/{filename}"
                db.session.add(coach)
                db.session.commit()
                flash("Profil du coach mis à jour.", "success")
            return redirect(url_for("admin") + "#gestion-coach")
        elif action == "supprimer_joueur":
            joueur = db.session.get(Joueur, request.form.get("joueur_id", type=int))
            if joueur:
                PerformanceJoueur.query.filter_by(joueur_id=joueur.id).delete(synchronize_session=False)
                db.session.delete(joueur)
                db.session.commit()
                flash("Joueur retiré de l’effectif avec ses évaluations.", "success")
            return redirect(url_for("admin") + "#gestion-effectif")
        elif action == "joueur":
            nom, poste = request.form.get("nom", "").strip(), request.form.get("poste", "").strip()
            if nom and poste:
                db.session.add(Joueur(nom=nom, poste=poste,
                                      numero=request.form.get("numero", type=int),
                                      profil=request.form.get("profil", "").strip()))
                db.session.commit()
                flash("Joueur ajouté.", "success")
        elif action == "evenement":
            titre = request.form.get("titre", "").strip()
            type_evenement = request.form.get("type", "")
            date_value = request.form.get("date_heure", "")
            try:
                date_heure = datetime.fromisoformat(date_value)
            except ValueError:
                date_heure = None
            if titre and date_heure and type_evenement in {"entrainement", "match"}:
                db.session.add(Evenement(
                    titre=titre, type=type_evenement, date_heure=date_heure,
                    lieu=request.form.get("lieu", "").strip(),
                    description=request.form.get("description", "").strip()))
                db.session.commit()
                flash("Rendez-vous ajouté au calendrier.", "success")
            else:
                flash("Renseignez un titre, une date et un type valides.", "error")
        elif action == "supprimer_evenement":
            item = db.session.get(Evenement, request.form.get("id", type=int))
            if item:
                db.session.delete(item)
                db.session.commit()
                flash("Rendez-vous supprimé du calendrier.", "success")
        elif action == "supprimer_candidature":
            item = db.session.get(Candidature, request.form.get("id", type=int))
            if item:
                db.session.delete(item)
                db.session.commit()
                flash("Candidature supprimée.", "success")
        elif action == "evaluer_joueur":
            joueur_id = request.form.get("joueur_id", type=int)
            joueur = db.session.get(Joueur, joueur_id)
            if joueur:
                perf = PerformanceJoueur(
                    joueur_id=joueur.id,
                    contexte=request.form.get("contexte", "match") if request.form.get("contexte") in {"match", "entrainement"} else "match",
                    temps_jeu=max(0, request.form.get("temps_jeu", type=int) or 0),
                    buts=max(0, request.form.get("buts", type=int) or 0),
                    passes_decisives=max(0, request.form.get("passes_decisives", type=int) or 0),
                    course_km=max(0.0, request.form.get("course_km", type=float) or 0.0),
                    passes_reussies=min(100, max(0, request.form.get("passes_reussies", type=int) or 70)),
                    tirs_cadres=max(0, request.form.get("tirs_cadres", type=int) or 0),
                    duels_gagnes=min(100, max(0, request.form.get("duels_gagnes", type=int) or 50)),
                )
                stats = compute_fc25_stats(perf, joueur)
                perf.note_globale = stats["OVR"]
                perf.aptitude_pct = stats["aptitude"]
                db.session.add(perf)
                db.session.commit()
                flash(f"Performance de {joueur.nom} enregistrée (OVR {perf.note_globale}).", "success")
                return redirect(url_for("admin", joueur_id=joueur.id) + "#evaluation-joueurs")
        elif action == "blessure_joueur":
            joueur_id = request.form.get("joueur_id", type=int)
            joueur = db.session.get(Joueur, joueur_id)
            if joueur:
                blesse = request.form.get("blesse") == "1"
                joueur.blesse = blesse
                if blesse:
                    joueur.type_blessure = request.form.get("type_blessure", "").strip()
                    joueur.temps_recuperation = request.form.get("temps_recuperation", "").strip()
                    flash(f"Statut blessé enregistré pour {joueur.nom}.", "success")
                else:
                    joueur.type_blessure = ""
                    joueur.temps_recuperation = ""
                    flash(f"{joueur.nom} est de nouveau déclaré apte.", "success")
                db.session.commit()
                return redirect(url_for("admin", joueur_id=joueur.id) + "#evaluation-joueurs")
        elif action == "logout":
            session.pop("admin", None)
            return redirect(url_for("admin"))

    candidatures = Candidature.query.order_by(Candidature.cree_le.desc()).all()
    joueurs = Joueur.query.order_by(Joueur.nom).all()
    selected_id = request.args.get("joueur_id", type=int)
    selected_joueur = db.session.get(Joueur, selected_id) if selected_id else (joueurs[0] if joueurs else None)
    selected_perf = (
        PerformanceJoueur.query.filter_by(joueur_id=selected_joueur.id)
        .order_by(PerformanceJoueur.cree_le.desc())
        .first()
        if selected_joueur else None
    )
    fc25_stats = compute_fc25_stats(selected_perf, selected_joueur) if selected_joueur else None
    return render_template("admin.html", unavailable=False,
                           resultats=Resultat.query.order_by(Resultat.date_match.desc()).all() if session.get("admin") else [],
                           resultat_edit=db.session.get(Resultat, request.args.get("resultat_id", type=int)) if session.get("admin") and request.args.get("resultat_id", type=int) else None,
                           coach=db.session.get(Coach, 1) if session.get("admin") else None,
                           logged_in=session.get("admin", False),
                           candidatures=candidatures,
                           en_attente=sum(c.statut == "en_attente" for c in candidatures),
                           acceptees=sum(c.statut == "acceptee" for c in candidatures),
                           refusees=sum(c.statut == "refusee" for c in candidatures),
                           evenements=Evenement.query.order_by(Evenement.date_heure.asc()).all(),
                           joueurs=joueurs,
                           selected_joueur=selected_joueur,
                           selected_perf=selected_perf,
                           fc25_stats=fc25_stats)


with app.app_context():
    db.create_all()
    # Ajoute la colonne sans effacer les candidatures déjà enregistrées.
    columns = {column["name"] for column in inspect(db.engine).get_columns("candidature")}
    if "statut" not in columns:
        with db.engine.begin() as connection:
            connection.execute(text(
                "ALTER TABLE candidature ADD COLUMN statut VARCHAR(20) NOT NULL DEFAULT 'en_attente'"
            ))
    if "refusee_le" not in columns:
        with db.engine.begin() as connection:
            connection.execute(text("ALTER TABLE candidature ADD COLUMN refusee_le DATETIME"))
    # Les anciens refus n’ont pas de date connue. Le délai commence à la migration.
    Candidature.query.filter_by(statut="refusee", refusee_le=None).update(
        {Candidature.refusee_le: datetime.utcnow()}, synchronize_session=False
    )
    db.session.commit()
    joueur_columns = {column["name"] for column in inspect(db.engine).get_columns("joueur")}
    with db.engine.begin() as connection:
        if "blesse" not in joueur_columns:
            connection.execute(text("ALTER TABLE joueur ADD COLUMN blesse BOOLEAN NOT NULL DEFAULT 0"))
        if "type_blessure" not in joueur_columns:
            connection.execute(text("ALTER TABLE joueur ADD COLUMN type_blessure VARCHAR(120) DEFAULT ''"))
        if "temps_recuperation" not in joueur_columns:
            connection.execute(text("ALTER TABLE joueur ADD COLUMN temps_recuperation VARCHAR(80) DEFAULT ''"))


if __name__ == "__main__":
    app.run(debug=False)
