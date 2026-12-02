--
-- PostgreSQL database dump
--

\restrict QEg6IB0FgpBSCdeDNBYW0spAR03CxLxHWUoh0q6QPG1ptfJeNkihrtcSnoXYgCj

-- Dumped from database version 15.18 (Debian 15.18-1.pgdg13+1)
-- Dumped by pg_dump version 15.18 (Debian 15.18-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: certificates; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.certificates (
    id integer NOT NULL,
    user_id integer,
    course_id integer,
    file_url character varying,
    issued_at timestamp without time zone,
    expires_at timestamp without time zone NOT NULL,
    expiry_reminder_sent boolean
);


ALTER TABLE public.certificates OWNER TO esg;

--
-- Name: certificates_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.certificates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.certificates_id_seq OWNER TO esg;

--
-- Name: certificates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.certificates_id_seq OWNED BY public.certificates.id;


--
-- Name: companies; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.companies (
    id integer NOT NULL,
    name character varying,
    logo_url character varying,
    created_at timestamp without time zone
);


ALTER TABLE public.companies OWNER TO esg;

--
-- Name: companies_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.companies_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.companies_id_seq OWNER TO esg;

--
-- Name: companies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.companies_id_seq OWNED BY public.companies.id;


--
-- Name: courses; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.courses (
    id integer NOT NULL,
    "order" integer,
    title character varying,
    description text,
    created_at timestamp without time zone,
    is_standard_training boolean,
    validity_months integer,
    certificate_template_url character varying,
    company_id integer NOT NULL
);


ALTER TABLE public.courses OWNER TO esg;

--
-- Name: courses_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.courses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.courses_id_seq OWNER TO esg;

--
-- Name: courses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.courses_id_seq OWNED BY public.courses.id;


--
-- Name: email_logs; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.email_logs (
    id integer NOT NULL,
    recipient_email character varying,
    sender_email character varying,
    cc_email character varying,
    email_type character varying,
    status character varying,
    sent_at timestamp without time zone,
    error_message text
);


ALTER TABLE public.email_logs OWNER TO esg;

--
-- Name: email_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.email_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.email_logs_id_seq OWNER TO esg;

--
-- Name: email_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.email_logs_id_seq OWNED BY public.email_logs.id;


--
-- Name: enrollments; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.enrollments (
    id integer NOT NULL,
    user_id integer,
    course_id integer,
    enrolled_at timestamp without time zone,
    reminder_sent boolean
);


ALTER TABLE public.enrollments OWNER TO esg;

--
-- Name: enrollments_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.enrollments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.enrollments_id_seq OWNER TO esg;

--
-- Name: enrollments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.enrollments_id_seq OWNED BY public.enrollments.id;


--
-- Name: materials; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.materials (
    id integer NOT NULL,
    module_id integer,
    title character varying,
    file_url character varying
);


ALTER TABLE public.materials OWNER TO esg;

--
-- Name: materials_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.materials_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.materials_id_seq OWNER TO esg;

--
-- Name: materials_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.materials_id_seq OWNED BY public.materials.id;


--
-- Name: module_progress; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.module_progress (
    id integer NOT NULL,
    user_id integer,
    module_id integer,
    is_completed boolean,
    score_final double precision,
    completed_at timestamp without time zone
);


ALTER TABLE public.module_progress OWNER TO esg;

--
-- Name: module_progress_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.module_progress_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.module_progress_id_seq OWNER TO esg;

--
-- Name: module_progress_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.module_progress_id_seq OWNED BY public.module_progress.id;


--
-- Name: modules; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.modules (
    id integer NOT NULL,
    course_id integer,
    "order" integer,
    title character varying,
    description text,
    video_url character varying,
    thumbnail_url character varying
);


ALTER TABLE public.modules OWNER TO esg;

--
-- Name: modules_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.modules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.modules_id_seq OWNER TO esg;

--
-- Name: modules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.modules_id_seq OWNED BY public.modules.id;


--
-- Name: question_attempts; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.question_attempts (
    id integer NOT NULL,
    user_id integer,
    question_id integer,
    is_correct boolean,
    answered_at timestamp without time zone
);


ALTER TABLE public.question_attempts OWNER TO esg;

--
-- Name: question_attempts_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.question_attempts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.question_attempts_id_seq OWNER TO esg;

--
-- Name: question_attempts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.question_attempts_id_seq OWNED BY public.question_attempts.id;


--
-- Name: questions; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.questions (
    id integer NOT NULL,
    module_id integer,
    text text,
    option_a character varying,
    option_b character varying,
    option_c character varying,
    option_d character varying,
    correct_option character varying,
    is_final_exam boolean,
    "timestamp" double precision,
    course_id integer
);


ALTER TABLE public.questions OWNER TO esg;

--
-- Name: questions_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.questions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.questions_id_seq OWNER TO esg;

--
-- Name: questions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.questions_id_seq OWNED BY public.questions.id;


--
-- Name: team_leaders; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.team_leaders (
    id integer NOT NULL,
    team_id integer,
    user_id integer
);


ALTER TABLE public.team_leaders OWNER TO esg;

--
-- Name: team_leaders_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.team_leaders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.team_leaders_id_seq OWNER TO esg;

--
-- Name: team_leaders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.team_leaders_id_seq OWNED BY public.team_leaders.id;


--
-- Name: teams; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.teams (
    id integer NOT NULL,
    name character varying,
    description text,
    company_id integer NOT NULL
);


ALTER TABLE public.teams OWNER TO esg;

--
-- Name: teams_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.teams_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.teams_id_seq OWNER TO esg;

--
-- Name: teams_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.teams_id_seq OWNED BY public.teams.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: esg
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying,
    email character varying,
    hashed_password character varying,
    role character varying,
    status character varying,
    department character varying NOT NULL,
    team_id integer NOT NULL,
    invite_token character varying,
    invite_expires_at timestamp without time zone,
    invited_by_id integer,
    reset_token character varying,
    reset_token_expires timestamp without time zone,
    must_change_password boolean,
    company_id integer
);


ALTER TABLE public.users OWNER TO esg;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: esg
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.users_id_seq OWNER TO esg;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: esg
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: certificates id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.certificates ALTER COLUMN id SET DEFAULT nextval('public.certificates_id_seq'::regclass);


--
-- Name: companies id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.companies ALTER COLUMN id SET DEFAULT nextval('public.companies_id_seq'::regclass);


--
-- Name: courses id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.courses ALTER COLUMN id SET DEFAULT nextval('public.courses_id_seq'::regclass);


--
-- Name: email_logs id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.email_logs ALTER COLUMN id SET DEFAULT nextval('public.email_logs_id_seq'::regclass);


--
-- Name: enrollments id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.enrollments ALTER COLUMN id SET DEFAULT nextval('public.enrollments_id_seq'::regclass);


--
-- Name: materials id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.materials ALTER COLUMN id SET DEFAULT nextval('public.materials_id_seq'::regclass);


--
-- Name: module_progress id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.module_progress ALTER COLUMN id SET DEFAULT nextval('public.module_progress_id_seq'::regclass);


--
-- Name: modules id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.modules ALTER COLUMN id SET DEFAULT nextval('public.modules_id_seq'::regclass);


--
-- Name: question_attempts id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.question_attempts ALTER COLUMN id SET DEFAULT nextval('public.question_attempts_id_seq'::regclass);


--
-- Name: questions id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.questions ALTER COLUMN id SET DEFAULT nextval('public.questions_id_seq'::regclass);


--
-- Name: team_leaders id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.team_leaders ALTER COLUMN id SET DEFAULT nextval('public.team_leaders_id_seq'::regclass);


--
-- Name: teams id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.teams ALTER COLUMN id SET DEFAULT nextval('public.teams_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: certificates; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.certificates (id, user_id, course_id, file_url, issued_at, expires_at, expiry_reminder_sent) FROM stdin;
1	5	2		2026-08-20 12:26:01.303143	2027-02-20 12:26:01.30132	f
\.


--
-- Data for Name: companies; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.companies (id, name, logo_url, created_at) FROM stdin;
2	Cri Geo Biogás	/uploads/company_logo_c425dda5-a08e-4d11-9ccf-96c6d5e9f519_MKT_Logo_CriGeo__Colorida.png	2026-08-20 11:54:06.674885
1	Geo Elétrica Tamboara	/uploads/company_logo_f6055b25-0538-4489-8108-d87689d7225a_MKT_Logo_Tba_06.09.2024_Azul.png	2026-08-19 21:02:36.789873
3	Geo bio gas&carbon	/uploads/company_logo_6cb3cb07-3984-4e8a-b212-781d198cb8c2_MKT_LOGO_GEO_AZUL_12.06.2026.png	2026-08-20 11:57:50.969723
4	Geo	\N	2026-08-20 19:19:16.699007
\.


--
-- Data for Name: courses; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.courses (id, "order", title, description, created_at, is_standard_training, validity_months, certificate_template_url, company_id) FROM stdin;
1	1	Segurança da Informação	Princípios básicos de segurança digital e proteção de dados — Introdução à LGPD.	2026-08-14 13:46:40.364984	f	\N	\N	1
2	1	ESG	Curso ESG	2026-08-18 14:24:10.23751	f	6	\N	1
5	1	NR-17 Ergonimia	NR-17 Ergonomia	2026-09-11 18:53:46.37423	f	\N	\N	4
6	1	NR-18 Segurança e saúde no trabalho na indústria da construção	NR-18 Segurança e saúde no trabalho na indústria da construção 	2026-09-11 19:14:33.216545	f	\N	\N	4
7	1	NR-20 Inflamáveis 	NR-20 Inflamáveis 	2026-09-11 19:17:54.9227	f	\N	\N	4
8	1	NR-26 Sinalização de segurança	NR-26 Sinalização de segurança	2026-09-11 19:23:58.647405	f	\N	\N	4
9	1	NR-33 Segurança e saúde no trabalho em espaços confinados	NR-33 Segurança e saúde no trabalho em espaços confinados	2026-09-11 19:27:26.136109	f	\N	\N	4
10	1	NR-35 Trabalho em altura	NR-35 Trabalho em altura	2026-09-11 19:30:06.702294	f	\N	\N	4
\.


--
-- Data for Name: email_logs; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.email_logs (id, recipient_email, sender_email, cc_email, email_type, status, sent_at, error_message) FROM stdin;
1	isabela.bolonhesi@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	invite	ERRO	2026-08-18 14:15:43.290838	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
2	joao.tonin@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	invite	ERRO	2026-08-18 14:17:21.16483	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
3	joao.tonin@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	reset_password	ERRO	2026-08-18 14:30:45.867053	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
4	joao.tonin@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	reset_password	ERRO	2026-08-18 14:33:41.617238	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
5	isabela.bolonhesi@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	reset_password	ERRO	2026-08-18 14:38:56.688726	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
6	joao.tonin@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	reset_password	ERRO	2026-08-18 17:23:06.013451	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
7	isabela.bolonhesi@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	reset_password	ERRO	2026-08-18 17:25:49.798956	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
8	giovanni.paiva@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	invite	ERRO	2026-08-18 17:32:58.794367	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
9	giovanni.paiva@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	reset_password	ERRO	2026-08-18 17:33:12.83269	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
10	isabela.bolonhesi@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	team_added	ERRO	2026-08-18 17:41:41.456645	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
11	joao.tonin@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	team_added	ERRO	2026-08-18 17:41:41.465945	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
12	giovanni.paiva@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	team_added	ERRO	2026-08-18 17:41:41.474607	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
13	isabela.bolonhesi@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	reset_password	ERRO	2026-08-18 20:26:54.362702	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
14	isabela.bolonhesi@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	reset_password	ERRO	2026-08-19 19:20:02.654027	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
15	izadora.silva@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	invite	ERRO	2026-08-20 12:28:35.947298	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
16	joao.tonin@geobiogas.tech	esg@geobiogas.tech	izadora.silva@geobiogas.tech	course_reminder	ERRO	2026-08-26 09:22:12.564892	SMTP não configurado (defina SMTP_HOST no .env para ativar o envio real)
\.


--
-- Data for Name: enrollments; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.enrollments (id, user_id, course_id, enrolled_at, reminder_sent) FROM stdin;
1	5	2	2026-08-18 20:28:05.537766	t
2	4	2	2026-08-18 20:28:25.958208	t
3	6	2	2026-08-20 12:30:22.60541	t
4	7	5	2026-09-21 19:11:01.604304	f
5	7	6	2026-09-21 19:11:07.371285	f
6	7	7	2026-09-21 19:11:12.811566	f
7	7	8	2026-09-21 19:11:18.930003	f
8	7	9	2026-09-21 19:11:30.110468	f
9	7	10	2026-09-21 19:11:34.502796	f
\.


--
-- Data for Name: materials; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.materials (id, module_id, title, file_url) FROM stdin;
\.


--
-- Data for Name: module_progress; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.module_progress (id, user_id, module_id, is_completed, score_final, completed_at) FROM stdin;
1	5	1	t	100	2026-08-20 12:25:27.658484
2	5	2	t	100	2026-08-20 12:25:33.119304
3	5	3	t	100	2026-08-20 12:25:49.588392
4	5	4	t	100	2026-08-20 12:25:57.555617
5	5	5	t	100	2026-08-20 12:26:01.284978
6	6	1	t	100	2026-08-20 12:31:29.976717
\.


--
-- Data for Name: modules; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.modules (id, course_id, "order", title, description, video_url, thumbnail_url) FROM stdin;
1	2	1	Módulo 01	Introdução	/video/a8be3a8b-fb1e-4d74-b8e9-0b2cf6ee18bf_Introducao_1.mp4	\N
4	2	4	Módulo 04	Direcionadores ESG	/video/9b09ce41-a5a1-431a-80e6-125b19eeceda_Secao4_DirecionadoresESG_1.mp4	\N
5	2	5	Módulo 05	Relatório de Sustentabilidade	/video/a3376928-dfa7-4b2d-aeb9-e57ae7bfbe4e_Secao5_RelatorioSustentabilidade_1.mp4	\N
2	2	2	Módulo 02	Contexto ESG	/video/b9844bf1-3530-44f3-a1fa-98e4e6ecf229_Secao1_Contexto_1.mp4	\N
3	2	3	Módulo 03	Marcos ESG	/video/115f46b0-50e5-4726-8003-c91875429552_Secao3_MarcosESG_1.mp4	\N
9	5	1	Módulo 1	NR-17 Ergonomia	/video/b0706a50-d457-4e17-b9f2-cff325c2c204_NR-17_Ergonomia.mp4	\N
10	6	1	Módulo 1	NR-18 Segurança e saúde no trabalho na indústria da construção 	/video/ebbd3064-4529-4dc7-8760-392b44d74d0d_NR-18.mp4	\N
11	7	1	Módulo 1	NR-20 Inflamáveis	/video/4bfce159-b27c-4390-b77c-9e832b2aa095_NR-20_Inflam_veis.mp4	\N
12	8	1	Módulo 1	NR-26 Sinalização de segurança	/video/7ef07366-26d7-4893-adeb-ac71e516756a_NR-26_Sinaliza_o_de_seguran_a.mp4	\N
13	9	1	Módulo 1	NR-33 Segurança e saúde no trabalho em espaços confinados	/video/9ffe2c7e-31c4-4114-a99c-5150c7621338_NR-33_Seguran_a_e_sa_de_no_trabalho_em_espa_os_confinados.mp4	\N
14	10	1	Módulo 1	NR-35 Trabalho em altura	/video/890ea3db-d8ab-403d-9edb-6939f7db529f_NR-35-_Trabalho_em_altura.mp4	\N
\.


--
-- Data for Name: question_attempts; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.question_attempts (id, user_id, question_id, is_correct, answered_at) FROM stdin;
\.


--
-- Data for Name: questions; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.questions (id, module_id, text, option_a, option_b, option_c, option_d, correct_option, is_final_exam, "timestamp", course_id) FROM stdin;
1	1	Teste	1	3	2	4	A	f	0	\N
2	1	Teste	1	3	2	4	A	f	55	\N
3	1	Teste	1	3	2	4	A	f	90	\N
4	2	Teste	1	3	2	4	B	f	133	\N
5	2	Teste	1	3	2	4	C	f	655	\N
6	4	Teste	1	3	2	4	D	f	258	\N
7	4	Teste	1	3	2	4	A	f	513	\N
8	5	Teste	1	3	2	4	B	f	7	\N
9	5	Teste	1	3	2	4	B	f	49	\N
10	5	Teste	1	3	2	4	C	f	64	\N
\.


--
-- Data for Name: team_leaders; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.team_leaders (id, team_id, user_id) FROM stdin;
1	2	2
2	3	3
\.


--
-- Data for Name: teams; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.teams (id, name, description, company_id) FROM stdin;
1	Sem Equipe	Time padrão para usuários sem equipe atribuída	1
2	Alpha	Equipe de Operações	1
3	Regulatório & ESG	Time Regulatório & ESG	1
4	Sem Equipe	Time padrão para usuários sem equipe atribuída	4
5	Alpha	Equipe de Operações	4
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: esg
--

COPY public.users (id, username, email, hashed_password, role, status, department, team_id, invite_token, invite_expires_at, invited_by_id, reset_token, reset_token_expires, must_change_password, company_id) FROM stdin;
1	admin	admin@geotrilha.com.br	$argon2id$v=19$m=65536,t=3,p=4$DKH0PqdUSqkVYqx1rrUWog$f/vShWWaOaqtyWIZDWpsJa7Db4GdQC04kb0zIyekh60	super_admin	ativo	Administração	1	\N	\N	\N	\N	\N	f	\N
2	lider	lider@geotrilha.com.br	$argon2id$v=19$m=65536,t=3,p=4$c06JMaZ0LiUEwHgPAYAQQg$73g6yiGvWmRESCPsMyZ2zElufBV+7bqrLXjGSI2w7zo	lideranca	ativo	Operações	2	\N	\N	\N	\N	\N	f	1
4	João Victor Tonin	joao.tonin@geobiogas.tech	$argon2id$v=19$m=65536,t=3,p=4$MkbovTem1JpT6n3P+X9PCQ$1uYfH3McbdEjIRLBHUVe5cptaaNILffMQ09gyD1lhxc	colaborador	ativo	Engenharia de Planejamento	3	\N	\N	1	\N	\N	f	1
5	Giovanni Paiva	giovanni.paiva@geobiogas.tech	$argon2id$v=19$m=65536,t=3,p=4$gLD2/n/v/Z/TOmdsbc15Tw$m3Iism8fKqkfl2qq/a127xf0LvG1w2NxkRQJz1lSIQY	colaborador	ativo	Regulatório & ESG	3	w2dSaDyqojuAFIIKoF2s81DBInEHMVpSlSSgMFheNsc	2026-08-25 17:32:58.784685	1	\N	\N	f	1
3	Isabela Machado	isabela.bolonhesi@geobiogas.tech	$argon2id$v=19$m=65536,t=3,p=4$7V0LASDkXEtJaY3R+v///w$3R9JBIb8flr/Hx8Xs3vArtbKY3D5qjRnor0ye3U1pQc	lideranca	ativo	Regulatório & ESG	3	5WKH6GyfwwDPkz7I09SWd7CKTx6W9T4y_aOUqEbsdT8	2026-08-25 14:15:43.276199	1	\N	\N	f	1
6	Izadora Marques	izadora.silva@geobiogas.tech	$argon2id$v=19$m=65536,t=3,p=4$B4AQYkypVUqplTKGUAqBcA$BSItefm0T7XB/VyYbUdZT1H+ts5795YZFNNZKiDhYxY	colaborador	ativo	Regulatório & ESG	3	\N	\N	1	\N	\N	f	1
7	maiara	maiara.silva@geobiogas.tech	$argon2id$v=19$m=65536,t=3,p=4$h3BurVVKiXFu7R2D0DqHkA$mMcHZsLw8qIlYhlTdD+ShJUWRxC/JGX2BP3rUs8ghc0	colaborador	ativo	segurança do trabalho	1	\N	\N	\N	\N	\N	f	1
\.


--
-- Name: certificates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.certificates_id_seq', 1, true);


--
-- Name: companies_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.companies_id_seq', 4, true);


--
-- Name: courses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.courses_id_seq', 10, true);


--
-- Name: email_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.email_logs_id_seq', 16, true);


--
-- Name: enrollments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.enrollments_id_seq', 9, true);


--
-- Name: materials_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.materials_id_seq', 1, false);


--
-- Name: module_progress_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.module_progress_id_seq', 6, true);


--
-- Name: modules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.modules_id_seq', 14, true);


--
-- Name: question_attempts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.question_attempts_id_seq', 1, false);


--
-- Name: questions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.questions_id_seq', 10, true);


--
-- Name: team_leaders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.team_leaders_id_seq', 2, true);


--
-- Name: teams_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.teams_id_seq', 5, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: esg
--

SELECT pg_catalog.setval('public.users_id_seq', 7, true);


--
-- Name: certificates certificates_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_pkey PRIMARY KEY (id);


--
-- Name: companies companies_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_pkey PRIMARY KEY (id);


--
-- Name: courses courses_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_pkey PRIMARY KEY (id);


--
-- Name: email_logs email_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.email_logs
    ADD CONSTRAINT email_logs_pkey PRIMARY KEY (id);


--
-- Name: enrollments enrollments_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.enrollments
    ADD CONSTRAINT enrollments_pkey PRIMARY KEY (id);


--
-- Name: materials materials_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.materials
    ADD CONSTRAINT materials_pkey PRIMARY KEY (id);


--
-- Name: module_progress module_progress_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.module_progress
    ADD CONSTRAINT module_progress_pkey PRIMARY KEY (id);


--
-- Name: modules modules_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.modules
    ADD CONSTRAINT modules_pkey PRIMARY KEY (id);


--
-- Name: question_attempts question_attempts_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.question_attempts
    ADD CONSTRAINT question_attempts_pkey PRIMARY KEY (id);


--
-- Name: questions questions_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT questions_pkey PRIMARY KEY (id);


--
-- Name: team_leaders team_leaders_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.team_leaders
    ADD CONSTRAINT team_leaders_pkey PRIMARY KEY (id);


--
-- Name: team_leaders team_leaders_team_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.team_leaders
    ADD CONSTRAINT team_leaders_team_id_user_id_key UNIQUE (team_id, user_id);


--
-- Name: teams teams_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: ix_certificates_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_certificates_id ON public.certificates USING btree (id);


--
-- Name: ix_companies_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_companies_id ON public.companies USING btree (id);


--
-- Name: ix_companies_name; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_companies_name ON public.companies USING btree (name);


--
-- Name: ix_courses_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_courses_id ON public.courses USING btree (id);


--
-- Name: ix_courses_title; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_courses_title ON public.courses USING btree (title);


--
-- Name: ix_email_logs_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_email_logs_id ON public.email_logs USING btree (id);


--
-- Name: ix_email_logs_recipient_email; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_email_logs_recipient_email ON public.email_logs USING btree (recipient_email);


--
-- Name: ix_enrollments_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_enrollments_id ON public.enrollments USING btree (id);


--
-- Name: ix_materials_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_materials_id ON public.materials USING btree (id);


--
-- Name: ix_module_progress_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_module_progress_id ON public.module_progress USING btree (id);


--
-- Name: ix_modules_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_modules_id ON public.modules USING btree (id);


--
-- Name: ix_modules_title; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_modules_title ON public.modules USING btree (title);


--
-- Name: ix_question_attempts_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_question_attempts_id ON public.question_attempts USING btree (id);


--
-- Name: ix_questions_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_questions_id ON public.questions USING btree (id);


--
-- Name: ix_team_leaders_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_team_leaders_id ON public.team_leaders USING btree (id);


--
-- Name: ix_teams_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_teams_id ON public.teams USING btree (id);


--
-- Name: ix_users_email; Type: INDEX; Schema: public; Owner: esg
--

CREATE UNIQUE INDEX ix_users_email ON public.users USING btree (email);


--
-- Name: ix_users_id; Type: INDEX; Schema: public; Owner: esg
--

CREATE INDEX ix_users_id ON public.users USING btree (id);


--
-- Name: ix_users_username; Type: INDEX; Schema: public; Owner: esg
--

CREATE UNIQUE INDEX ix_users_username ON public.users USING btree (username);


--
-- Name: certificates certificates_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id);


--
-- Name: certificates certificates_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: courses courses_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id);


--
-- Name: enrollments enrollments_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.enrollments
    ADD CONSTRAINT enrollments_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id);


--
-- Name: enrollments enrollments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.enrollments
    ADD CONSTRAINT enrollments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: materials materials_module_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.materials
    ADD CONSTRAINT materials_module_id_fkey FOREIGN KEY (module_id) REFERENCES public.modules(id);


--
-- Name: module_progress module_progress_module_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.module_progress
    ADD CONSTRAINT module_progress_module_id_fkey FOREIGN KEY (module_id) REFERENCES public.modules(id);


--
-- Name: module_progress module_progress_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.module_progress
    ADD CONSTRAINT module_progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: modules modules_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.modules
    ADD CONSTRAINT modules_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id);


--
-- Name: question_attempts question_attempts_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.question_attempts
    ADD CONSTRAINT question_attempts_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.questions(id);


--
-- Name: question_attempts question_attempts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.question_attempts
    ADD CONSTRAINT question_attempts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: questions questions_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT questions_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id);


--
-- Name: questions questions_module_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT questions_module_id_fkey FOREIGN KEY (module_id) REFERENCES public.modules(id);


--
-- Name: team_leaders team_leaders_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.team_leaders
    ADD CONSTRAINT team_leaders_team_id_fkey FOREIGN KEY (team_id) REFERENCES public.teams(id);


--
-- Name: team_leaders team_leaders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.team_leaders
    ADD CONSTRAINT team_leaders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: teams teams_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id);


--
-- Name: users users_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id);


--
-- Name: users users_invited_by_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_invited_by_id_fkey FOREIGN KEY (invited_by_id) REFERENCES public.users(id);


--
-- Name: users users_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: esg
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_team_id_fkey FOREIGN KEY (team_id) REFERENCES public.teams(id);


--
-- PostgreSQL database dump complete
--

\unrestrict QEg6IB0FgpBSCdeDNBYW0spAR03CxLxHWUoh0q6QPG1ptfJeNkihrtcSnoXYgCj

