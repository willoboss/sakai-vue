<template>
<p>landing page</p>
</template>

 <style scoped>
        :root {
            --primary-blue: #0A2647;
            --primary-orange: #FF6F00;
            --accent-light: #F8F9FA;
            --text-dark: #2C3E50;
            --white: #ffffff;
        }

        html {
            scroll-behavior: smooth;
            /* scroll-padding-top géré aussi par le JS, mais on le garde pour les ancres */
            scroll-padding-top: 110px;
        }

        body {
            font-family: 'Poppins', sans-serif;
            color: var(--text-dark);
            overflow-x: hidden;
            position: relative;
        }

        h1, h2, h3, .verse-text {
            font-family: 'Playfair Display', serif;
        }

        /* --- Navigation --- */
        .navbar {
            background: var(--white);
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
            padding: 0.8rem 0;
            transition: all 0.3s;
            height: 90px;
        }
        .navbar-brand {
            font-weight: 700;
            color: var(--primary-blue) !important;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .navbar-brand img {
            height: 55px;
            width: auto;
        }
        .nav-link {
            color: var(--primary-blue) !important;
            font-weight: 500;
            margin-left: 10px;
            font-size: 0.95rem;
            transition: color 0.3s;
        }
        .nav-link:hover {
            color: var(--primary-orange) !important;
        }
        /* Classe active gérée par le JS */
        .nav-link.active {
            color: var(--primary-orange) !important;
            font-weight: 700;
        }
        .btn-don {
            background-color: var(--primary-orange);
            color: white !important;
            border-radius: 50px;
            padding: 8px 25px;
            font-weight: 600;
            box-shadow: 0 4px 15px rgba(255, 111, 0, 0.3);
            transition: all 0.3s;
        }
        .btn-don:hover {
            background-color: var(--primary-blue);
            color: white !important;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(10, 38, 71, 0.3);
        }

        /* --- Hero Section (Carousel Background) --- */
        .hero {
            position: relative;
            min-height: 90vh;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            text-align: center;
            padding-top: 100px;
            padding-bottom: 80px;
            overflow: hidden;
        }
        .hero-carousel {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 0;
        }
        .hero-carousel .carousel-item {
            height: 100vh;
        }
        .hero-carousel img {
            object-fit: cover;
            width: 100%;
            height: 100%;
        }
        .hero-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(rgba(10, 38, 71, 0.7), rgba(10, 38, 71, 0.6));
            z-index: 1;
        }
        .hero-content {
            position: relative;
            z-index: 2;
        }

        .hero h1 {
            font-size: 3.5rem;
            font-weight: 700;
            margin-bottom: 20px;
            letter-spacing: -1px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
        }
        .hero-verse {
            font-size: 1.3rem;
            font-style: italic;
            border-left: 4px solid var(--primary-orange);
            padding-left: 20px;
            display: inline-block;
            background: rgba(255,255,255,0.1);
            backdrop-filter: blur(5px);
            padding: 20px;
            margin-top: 30px;
            border-radius: 0 10px 10px 0;
            max-width: 800px;
        }

        /* --- Sections Titles --- */
        section {
            padding: 90px 0;
        }
        .section-title {
            text-align: center;
            margin-bottom: 60px;
            color: var(--primary-blue);
            font-weight: 700;
            font-size: 2.5rem;
            position: relative;
            display: inline-block;
            width: 100%;
        }
        .section-title::after {
            content: '';
            display: block;
            width: 60px;
            height: 4px;
            background: var(--primary-orange);
            margin: 15px auto 0;
            border-radius: 2px;
        }
        .section-title.text-start::after {
            margin: 15px 0 0 0;
        }

        /* --- Responsables Tabs & Cards --- */
        .nav-pills {
            justify-content: center;
            margin-bottom: 40px;
            gap: 10px;
        }
        .nav-pills .nav-link {
            background-color: transparent;
            border: 2px solid var(--primary-blue);
            color: var(--primary-blue) !important;
            border-radius: 30px;
            padding: 10px 30px;
            margin: 0 5px;
            font-weight: 600;
        }
        .nav-pills .nav-link.active, .nav-pills .nav-link:hover {
            background-color: var(--primary-blue);
            color: white !important;
        }

        .leader-card {
            border: none;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0,0,0,0.08);
            transition: all 0.4s ease;
            background: white;
            height: 100%;
        }
        .leader-card:hover {
            transform: translateY(-10px);
            box-shadow: 0 20px 40px rgba(0,0,0,0.12);
        }
        .leader-img-wrapper {
            overflow: hidden;
            height: 380px;
            position: relative;
        }
        .leader-img-wrapper img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: top center;
            transition: transform 0.6s ease;
        }
        .leader-card:hover .leader-img-wrapper img {
            transform: scale(1.08);
        }
        .leader-info {
            padding: 25px 20px;
            text-align: center;
            background: white;
            position: relative;
            z-index: 2;
        }
        .leader-info h5 {
            color: var(--primary-blue);
            font-weight: 700;
            font-size: 1.1rem;
            margin-bottom: 5px;
            text-transform: capitalize;
        }
        .leader-info span {
            color: var(--primary-orange);
            font-weight: 600;
            font-size: 0.85rem;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .main-pastor .leader-img-wrapper {
            height: 500px;
        }
        .main-pastor {
            border-bottom: 5px solid var(--primary-orange);
        }

        /* --- Programmes --- */
        .programme-item {
            background: white;
            padding: 25px;
            border-left: 5px solid var(--primary-blue);
            border-radius: 0 10px 10px 0;
            margin-bottom: 20px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.05);
            transition: all 0.3s;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .programme-item:hover {
            border-left-color: var(--primary-orange);
            transform: translateX(10px);
            box-shadow: 0 8px 25px rgba(0,0,0,0.1);
        }
        .prog-time {
            font-weight: 700;
            color: var(--primary-orange);
            text-align: right;
            line-height: 1.2;
            font-size: 1.1rem;
        }
        .prog-time span {
            font-size: 0.9rem;
            color: #666;
            font-weight: 400;
        }

        /* --- Vidéos Section --- */
        .video-card {
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            transition: all 0.3s;
            background: white;
        }
        .video-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 30px rgba(0,0,0,0.15);
        }
        .video-title {
            padding: 15px;
            font-weight: 600;
            color: var(--primary-blue);
            font-size: 1rem;
        }

        /* --- Google Map Section --- */
        #google-map {
            padding-top: 0;
            padding-bottom: 80px;
        }
        .map-container {
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 15px 40px rgba(0,0,0,0.1);
            height: 450px;
            width: 100%;
            border: 5px solid white;
        }

        /* --- Footer --- */
        footer {
            background: var(--primary-blue);
            color: white;
            padding: 70px 0 20px;
        }
        footer a { color: rgba(255,255,255,0.7); text-decoration: none; transition: 0.3s; }
        footer a:hover { color: var(--primary-orange); padding-left: 5px; }
        .social-icons a {
            font-size: 1.2rem;
            margin-right: 15px;
            width: 40px;
            height: 40px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: rgba(255,255,255,0.1);
            color: white;
            transition: 0.3s;
        }
        .social-icons a:hover {
            background: var(--primary-orange);
            transform: rotate(360deg);
        }

        /* --- Mobile --- */
        @media (max-width: 768px) {
            .hero { padding-top: 140px; min-height: auto; padding-bottom: 60px; }
            .hero h1 { font-size: 2.2rem; }
            .hero-verse { font-size: 1rem; padding: 15px; }
            .leader-img-wrapper { height: 320px; }
            .programme-item { flex-direction: column; text-align: center; gap: 15px; }
            .prog-time { text-align: center; }
            .nav-pills { flex-direction: column; }
            .nav-pills .nav-link { margin-bottom: 10px; }
            .map-container { height: 350px; }
        }

        /* --- Actualités Section --- */
        .news-card {
            border: none;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 5px 15px rgba(0,0,0,0.05);
            transition: all 0.3s;
            background: white;
            height: 100%;
        }
        .news-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 30px rgba(0,0,0,0.1);
        }
        .news-img-top {
            height: 200px;
            object-fit: cover;
            width: 100%;
        }
        .news-date {
            background-color: var(--primary-orange);
            color: white;
            position: absolute;
            top: 15px;
            right: 15px;
            padding: 5px 15px;
            border-radius: 50px;
            font-size: 0.8rem;
            font-weight: 600;
        }
        .news-body {
            padding: 25px;
        }
        .news-title {
            font-family: 'Playfair Display', serif;
            color: var(--primary-blue);
            font-weight: 700;
            margin-bottom: 10px;
        }
        .btn-link-custom {
            color: var(--primary-orange);
            text-decoration: none;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            transition: 0.3s;
        }
        .btn-link-custom:hover {
            color: var(--primary-blue);
            padding-left: 5px;
        }

        /* --- Galerie Section --- */
        .gallery-item {
            position: relative;
            border-radius: 15px;
            overflow: hidden;
            height: 250px;
            cursor: pointer;
        }
        .gallery-item img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 0.5s ease;
        }
        .gallery-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(to top, rgba(10, 38, 71, 0.8), transparent);
            opacity: 0;
            transition: opacity 0.3s ease;
            display: flex;
            align-items: flex-end;
            padding: 20px;
        }
        .gallery-item:hover img {
            transform: scale(1.1);
        }
        .gallery-item:hover .gallery-overlay {
            opacity: 1;
        }
        .gallery-icon {
            color: var(--primary-orange);
            font-size: 1.5rem;
            transform: translateY(20px);
            transition: transform 0.3s ease;
        }
        .gallery-item:hover .gallery-icon {
            transform: translateY(0);
        }

        /* --- Style Section Ressources (Modals) --- */
        .resource-thumb {
            position: relative;
            border-radius: 15px;
            overflow: hidden;
            cursor: pointer;
            height: 250px; /* Hauteur fixe pour uniformité */
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }

        .resource-thumb img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 0.5s ease;
        }

        .play-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(10, 38, 71, 0.4); /* Voile bleu */
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0.8;
            transition: all 0.3s ease;
        }

        .play-btn-icon {
            width: 70px;
            height: 70px;
            background: var(--primary-orange); /* Orange EERVCI */
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            box-shadow: 0 0 0 0 rgba(255, 111, 0, 0.7);
            animation: pulse-orange 2s infinite;
        }

        .resource-thumb:hover img {
            transform: scale(1.1);
        }

        .resource-thumb:hover .play-overlay {
            background: rgba(10, 38, 71, 0.6);
        }

        .resource-caption {
            margin-top: 15px;
            text-align: center;
        }

        .resource-caption h5 {
            font-weight: 700;
            color: var(--primary-blue);
            margin-bottom: 5px;
        }

        /* Animation du bouton play */
        @keyframes pulse-orange {
            0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(255, 111, 0, 0.7); }
            70% { transform: scale(1); box-shadow: 0 0 0 15px rgba(255, 111, 0, 0); }
            100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(255, 111, 0, 0); }
        }
    </style>

