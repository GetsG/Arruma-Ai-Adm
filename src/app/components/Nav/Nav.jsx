'use client'
import styles from "./Nav.module.css"

import { useLayoutEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

import Logo from "../../../../public/Logo/Logo.png"


import GridViewIcon from '@mui/icons-material/GridView';            //Dashboard
import WarningAmberIcon from '@mui/icons-material/WarningAmber';    //Ocorrências
import ReceiptIcon from '@mui/icons-material/Receipt';              //Ordem De Serviço
import BarChartIcon from '@mui/icons-material/BarChart';            //Relatórios
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';          //Usuários
import SettingsIcon from '@mui/icons-material/Settings';            //Configurações
import LogoutIcon from '@mui/icons-material/Logout';                //Sair
import MenuIcon from '@mui/icons-material/Menu';                    //Abrir menu
import CloseIcon from '@mui/icons-material/Close';                  //Fechar menu

const TIPO_LABEL = {
    admin: 'Administrador',
    prestador: 'Prestador',
}

// pega as iniciais do nome pro avatarzinho do usuário logado
function getIniciais(nome) {
    if (!nome) return '—'
    const partes = nome.trim().split(/\s+/)
    const primeira = partes[0]?.[0] || ''
    const ultima = partes.length > 1 ? partes[partes.length - 1][0] : ''
    return (primeira + ultima).toUpperCase()
}

// menu lateral, usado em todas as telas internas. "tela" diz qual item fica destacado
export default function Nav({tela}){
    const router = useRouter()
    const { usuario, carregando } = useAuth()
    const ehPrestador = usuario?.tipo === 'prestador'
    // enquanto o perfil não carrega, não mostra os itens admin-only (evita flash pro prestador)
    const podeVerAdmin = !carregando && !ehPrestador

    // começa aberto no desktop e fechado no celular (decide isso antes de pintar, pra não "piscar")
    const [aberto, setAberto] = useState(true)
    useLayoutEffect(() => {
        setAberto(window.innerWidth > 768)
    }, [])

    // reflete o estado aberto/fechado em variáveis CSS globais — é assim que as telas sabem
    // o quanto precisam empurrar o conteúdo e dar espaço pro botão flutuante quando ele aparece
    useLayoutEffect(() => {
        document.documentElement.style.setProperty('--nav-offset', aberto ? '210px' : '0px')
        document.documentElement.style.setProperty('--nav-top-pad', aberto ? '30px' : '70px')
    }, [aberto])

    // limpa a sessão e volta pro login
    function handleSair() {
        localStorage.removeItem('token')
        localStorage.removeItem('usuario')
        sessionStorage.removeItem('token')
        sessionStorage.removeItem('usuario')
        router.push('/login')
    }

    return(
        <>
        {/* botão pra reabrir, só existe enquanto o menu está fechado */}
        {!aberto && (
            <button className={styles.navToggle} onClick={() => setAberto(true)} aria-label="Abrir menu">
                <MenuIcon/>
            </button>
        )}

        {/* fundo escuro atrás do menu — só aparece de verdade no celular (ver media query no CSS) */}
        {aberto && <div className={styles.overlay} onClick={() => setAberto(false)} />}

        <nav className={`${styles.navItems} ${!aberto ? styles.navFechado : ''}`}>

            <div className={styles.componentLogo}>
                <Image className={styles.logo} src={Logo} alt="Logo"/>
                <h2>Arruma Aí</h2>
                <button className={styles.navFechar} onClick={() => setAberto(false)} title="Fechar menu" aria-label="Fechar menu">
                    <CloseIcon fontSize="small"/>
                </button>
            </div>

            {/* itens admin-only ficam escondidos pro prestador */}
            {podeVerAdmin && (
                <a href="/dashboard" className={`${styles.navItem} ${tela === "dashboard" ? styles.navItemSelected : ""}`}>
                    <GridViewIcon sx={{color: tela === "dashboard" ? "#fff" : "#6b7280"}}/>
                    <p>Dashboard</p>
                </a>
            )}

            {podeVerAdmin && (
                <a href="/ocorrencias" className={`${styles.navItem} ${tela === "ocorrencias" ? styles.navItemSelected : ""}`}>
                    <WarningAmberIcon sx={{color: tela === "ocorrencias" ? "#fff" : "#6b7280"}}/>
                    <p>Ocorrências</p>
                </a>
            )}

            {/* OS fica visível pros dois tipos de usuário */}
            <a href="/ordens" className={`${styles.navItem} ${tela === "ordemdeservico" ? styles.navItemSelected : ""}`}>
                <ReceiptIcon sx={{color: tela === "ordemdeservico" ? "#fff" : "#6b7280"}}/>
                <p>Ordens de Serviço</p>
            </a>

            {podeVerAdmin && (
                <a href="/relatorios" className={`${styles.navItem} ${tela === "relatorios" ? styles.navItemSelected : ""}`}>
                    <BarChartIcon sx={{color: tela === "relatorios" ? "#fff" : "#6b7280"}}/>
                    <p>Relatórios</p>
                </a>
            )}

            {podeVerAdmin && (
                <a href="/usuarios" className={`${styles.navItem} ${tela === "usuarios" ? styles.navItemSelected : ""}`}>
                    <PeopleAltIcon sx={{color: tela === "usuarios" ? "#fff" : "#6b7280"}}/>
                    <p>Usuários</p>
                </a>
            )}

            {podeVerAdmin && (
                <a href="/configuracoes" className={`${styles.navItem} ${tela === "configuracoes" ? styles.navItemSelected : ""}`}>
                    <SettingsIcon sx={{color: tela === "configuracoes" ? "#fff" : "#6b7280"}}/>
                    <p>Configurações</p>
                </a>
            )}

            {/* mostra quem está logado, pra não ficar na dúvida */}
            {usuario && (
                <div className={styles.usuarioLogado}>
                    <div className={styles.usuarioAvatar}>{getIniciais(usuario.nome)}</div>
                    <div className={styles.usuarioInfo}>
                        <span className={styles.usuarioNome}>{usuario.nome}</span>
                        <span className={styles.usuarioTipo}>{TIPO_LABEL[usuario.tipo] || usuario.tipo}</span>
                    </div>
                </div>
            )}

            <button className={styles.navItemSair} onClick={handleSair}>
                <LogoutIcon sx={{color: "#dc2626"}}/>
                <p>Sair</p>
            </button>

        </nav>
        </>
    )
}
