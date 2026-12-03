/* ════════════════════════════════════════
   VISÃO ADMIN — usuários, convites, equipes, cursos/módulos, quiz
════════════════════════════════════════ */
Object.assign(App, {
    // ---- Filtro por situação + busca, compartilhado entre Usuários e Convites.
    // O estado (aba e texto buscado) fica guardado no App: depois de resetar
    // senha, atribuir curso etc. a tela recarrega e continua no mesmo lugar.
    _userGroup(status) {
        const s=(status||'').toLowerCase();
        if(s==='ativo') return 'ativo';
        if(s==='convite_pendente'||s==='invited') return 'enviado';
        if(s==='convite_expirado') return 'expirado';
        if(s==='pending') return 'aprovar';
        return 'desligado'; // inactive, cancelled, rejected
    },
    _filterState(key, def) {
        this._fs = this._fs || {};
        if(!this._fs[key]) this._fs[key] = {chip:def, q:''};
        return this._fs[key];
    },
    _filterBarHtml(key, items) {
        const st=this._filterState(key);
        const chips=[['todos','Todos'],['ativo','Ativos'],['enviado','Convite enviado'],['expirado','Expirados'],['aprovar','Aguardando aprovação'],['desligado','Desligados']];
        const count=g=>g==='todos'?items.filter(i=>this._userGroup(i.status)!=='desligado').length:items.filter(i=>this._userGroup(i.status)===g).length;
        return chips.filter(([g])=>g!=='aprovar'||count(g)>0).map(([g,l])=>{
            const on=st.chip===g;
            return `<button onclick="App._setChip('${key}','${g}')" style="padding:6px 12px;border-radius:20px;font-size:0.8rem;cursor:pointer;font-family:Outfit,sans-serif;font-weight:600;border:1px solid ${on?'var(--primary)':'var(--border)'};background:${on?'var(--primary)':'var(--bg-main)'};color:${on?'#fff':'var(--text-main)'}">${l} <span style="opacity:.75">${count(g)}</span></button>`;
        }).join('');
    },
    _setChip(key, chip) {
        this._filterState(key).chip=chip;
        (key==='users'?this._paintUsers:this._paintInvites).call(this);
    },
    _visibleItems(key, items) {
        const st=this._filterState(key);
        const q=(st.q||'').trim().toLowerCase();
        // Com texto na busca procura em TODOS (inclusive desligados): quem
        // procura uma pessoa não quer ficar trocando de aba até achar.
        if(q) return items.filter(i=>((i.full_name||'')+' '+i.username+' '+i.email).toLowerCase().includes(q));
        if(st.chip==='todos') return items.filter(i=>this._userGroup(i.status)!=='desligado');
        return items.filter(i=>this._userGroup(i.status)===st.chip);
    },
    _wireSearch(key, paint) {
        const el=document.getElementById('f-search'); if(!el) return;
        el.value=this._filterState(key).q||'';
        el.oninput=(e)=>{ this._filterState(key).q=e.target.value; paint.call(this); };
    },

    async renderAdminUsers() {
        this._resetContainerStyles();
        const isSuper = this.user.role === 'super_admin';
        this._uSuper = isSuper;
        const container=document.getElementById('app-container');
        container.innerHTML=this.sectionHeader({title:'Gestão de Usuários',actionLabel:'+ Convidar Usuário',actionFn:'App.showInviteUserModal()'})+`
            <div style="display:flex;gap:0.75rem;align-items:center;margin-bottom:0.75rem;flex-wrap:wrap">
                <input type="text" id="f-search" class="form-control" placeholder="🔍 Buscar por nome ou e-mail (procura em todos)..." style="max-width:360px">
                <button onclick="App.showBulkImportModal()" style="margin-left:auto;padding:7px 14px;border-radius:8px;font-size:0.85rem;cursor:pointer;background:var(--bg-main);border:1px solid var(--border);color:var(--text-main);font-family:Outfit,sans-serif;font-weight:600">⬆ Importar CSV</button>
            </div>
            <div id="f-chips" style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:1rem"></div>
            <div id="u-bulkbar" style="display:none;align-items:center;gap:0.6rem;flex-wrap:wrap;margin-bottom:0.75rem;padding:8px 12px;border-radius:10px;background:var(--bg-main);border:1px solid var(--primary)"></div>
            <div class="card" style="overflow-x:auto;padding:0">
                <table id="u-table">
                    <thead><tr><th style="width:34px"><input type="checkbox" id="u-selall" title="Selecionar todos desta lista" onchange="App._selectAllVisible(this.checked)"></th><th>Usuário</th><th>E-mail</th>${isSuper?'<th>Empresa</th>':''}<th>Depto</th><th>Cargo</th><th>Status</th><th>Ações</th></tr></thead>
                    <tbody><tr><td colspan="${isSuper?8:7}" class="loader">Carregando</td></tr></tbody>
                </table>
            </div>`;
        const [res, companies] = await Promise.all([
            fetch('/admin/users',{headers:this.apiHeaders()}),
            isSuper ? this._fetchCompanies() : Promise.resolve([])
        ]);
        this._uData=await res.json();
        this._uCompanies=companies;
        this._filterState('users','todos');
        this._wireSearch('users', this._paintUsers);
        this._paintUsers();
    },

    _paintUsers() {
        const isSuper=this._uSuper, users=this._uData||[];
        const companyName = id => ((this._uCompanies||[]).find(c=>c.id===id)||{}).name || '—';
        document.getElementById('f-chips').innerHTML=this._filterBarHtml('users', users);
        const tbody=document.querySelector('#u-table tbody');
        const list=this._visibleItems('users', users);
        this._sel=this._sel||new Set();
        // só continua selecionado quem ainda está visível na lista atual
        const vis=new Set(list.map(u=>u.id));
        [...this._sel].forEach(id=>{ if(!vis.has(id)) this._sel.delete(id); });
        this._paintBulkBar(list);
        if(!list.length){tbody.innerHTML=`<tr><td colspan="${isSuper?8:7}"><div class="empty-state"><div class="empty-icon">👥</div><p>Nenhum usuário nesta lista.</p></div></td></tr>`;return;}
        tbody.innerHTML=list.map(u=>{
            const g=this._userGroup(u.status);
            return `<tr>
                <td>${this.user.id!==u.id?`<input type="checkbox" class="u-sel" ${this._sel.has(u.id)?'checked':''} onchange="App._toggleSel(${u.id},this.checked)">`:''}</td>
                <td><strong>${u.username}</strong>${u.full_name?`<br><small style="color:var(--text-dim)">${u.full_name}</small>`:''}</td>
                <td style="font-size:0.82rem;color:var(--text-dim)">${u.email}</td>
                ${isSuper?`<td style="font-size:0.82rem;color:var(--text-dim)">${companyName(u.company_id)}</td>`:''}
                <td style="font-size:0.82rem;color:var(--text-dim)">${u.department||'—'}</td>
                <td style="font-size:0.82rem">${u.role}</td>
                <td>${this.statusBadge(u.status)}</td>
                <td><div style="display:flex;gap:4px;flex-wrap:wrap;padding:4px 0">
                    ${u.status==='pending'?this.actionBtn('✓ Aprovar',`App.changeUserStatus(${u.id},'ativo')`,'success'):''}
                    ${u.status==='pending'?this.actionBtn('✕ Rejeitar',`App.changeUserStatus(${u.id},'rejected')`,'danger'):''}
                    ${g==='desligado'?this.actionBtn('↩ Reativar',`App.changeUserStatus(${u.id},'ativo','Reativar ${u.username}? A pessoa volta a poder entrar.')`,'success'):''}
                    ${g!=='desligado'?this.actionBtn('Cargo',`App.editUserRole(${u.id},'${u.role}',${u.team_id||0},${u.company_id||0},'${(u.led_team_ids||[]).join(',')}')`):''}
                    ${g!=='desligado'?this.actionBtn('🎯 Curso',`App.showAssignCourseModal(${u.id},'${u.username.replace(/'/g,"\\'")}')`):''}
                    ${g!=='desligado'?this.actionBtn('🔑 Resetar',`App.triggerPasswordReset(${u.id},'${u.username}')`):''}
                    ${g!=='desligado'&&this.user.id!==u.id?this.actionBtn('Desligar',`App.changeUserStatus(${u.id},'inactive','Desligar ${u.username}? A pessoa perde o acesso e sai das listas e do progresso. O histórico é mantido e dá para reativar depois.')`):''}
                    ${this.user.id!==u.id?this.actionBtn('🗑',`App.deleteUser(${u.id},'${u.username}')`,'danger'):''}
                </div></td>
            </tr>`;
        }).join('');
    },

    _toggleSel(id, on) {
        this._sel=this._sel||new Set();
        on?this._sel.add(id):this._sel.delete(id);
        this._paintBulkBar(this._visibleItems('users', this._uData||[]));
    },
    _selectAllVisible(on) {
        this._sel=this._sel||new Set();
        this._visibleItems('users', this._uData||[]).forEach(u=>{ if(u.id!==this.user.id){ on?this._sel.add(u.id):this._sel.delete(u.id); } });
        document.querySelectorAll('#u-table .u-sel').forEach(c=>c.checked=on);
        this._paintBulkBar(this._visibleItems('users', this._uData||[]));
    },
    _paintBulkBar(list) {
        const bar=document.getElementById('u-bulkbar'); if(!bar) return;
        const n=this._sel.size;
        const all=document.getElementById('u-selall');
        const selectable=list.filter(u=>u.id!==this.user.id);
        if(all){ all.checked=n>0&&selectable.length>0&&selectable.every(u=>this._sel.has(u.id)); all.indeterminate=n>0&&!all.checked; }
        if(!n){ bar.style.display='none'; return; }
        const chosen=(this._uData||[]).filter(u=>this._sel.has(u.id));
        const toOff=chosen.filter(u=>this._userGroup(u.status)!=='desligado').length;
        const toOn=chosen.length-toOff;
        const btn=(label,fn,kind)=>this.actionBtn(label,fn,kind);
        bar.style.display='flex';
        bar.innerHTML=`<strong style="font-size:0.9rem">${n} selecionado${n>1?'s':''}</strong>
            ${toOff?btn(`Desligar ${toOff}`,`App.bulkSetStatus('inactive')`,'danger'):''}
            ${toOn?btn(`↩ Reativar ${toOn}`,`App.bulkSetStatus('ativo')`,'success'):''}
            ${btn('Limpar seleção',`App._clearSel()`)}`;
    },
    _clearSel() { this._sel=new Set(); this._paintUsers(); },
    async bulkSetStatus(status) {
        const off = status==='inactive';
        const chosen=(this._uData||[]).filter(u=>this._sel.has(u.id) && (off ? this._userGroup(u.status)!=='desligado' : this._userGroup(u.status)==='desligado'));
        if(!chosen.length) return;
        const names=chosen.slice(0,8).map(u=>u.username).join(', ')+(chosen.length>8?` e mais ${chosen.length-8}`:'');
        const msg = off
            ? `Desligar ${chosen.length} pessoa(s)?

${names}

Elas perdem o acesso e saem das listas e do progresso. O histórico é mantido e dá para reativar depois.`
            : `Reativar ${chosen.length} pessoa(s)?

${names}

Elas voltam a poder entrar.`;
        if(!confirm(msg)) return;
        const failed=[];
        for(const u of chosen){
            const fd=new FormData(); fd.append('new_status',status);
            try{
                const r=await fetch(`/admin/users/${u.id}/status`,{method:'POST',headers:this.apiHeaders(),body:fd});
                if(!r.ok) failed.push(u.username);
            }catch(e){ failed.push(u.username); }
        }
        this._sel=new Set();
        await this.renderAdminUsers();
        if(failed.length) alert(`Não consegui alterar: ${failed.join(', ')}.`);
    },

    async changeUserStatus(id, status, msg) {
        if(msg && !confirm(msg)) return;
        const fd=new FormData(); fd.append('new_status',status);
        await fetch(`/admin/users/${id}/status`,{method:'POST',headers:this.apiHeaders(),body:fd});
        this.renderAdminUsers();
    },

    async showInviteUserModal() {
        const modal=document.getElementById('modal-container'), body=document.getElementById('modal-body');
        const isLeader = this.user.role === 'lideranca';
        const teamsRes=await fetch('/teams',{headers:this.apiHeaders()}); let teams=await teamsRes.json();
        // Líder só convida pra uma equipe que ele mesmo lidera — /teams
        // devolve todas as equipes da empresa (usado em outros lugares),
        // então filtra aqui pra não oferecer opção que o backend vai rejeitar.
        if (isLeader) teams = teams.filter(t => (this.user.led_team_ids||[]).includes(t.id));
        const companySelect = await this._companySelectHtml('iu-company');
        body.className='';
        body.innerHTML=`<h3 style="margin-bottom:1rem;color:var(--primary)">Convidar Novo Usuário</h3>
            <form id="invite-user-form">
                <div class="form-group"><label>Nome completo</label><input type="text" id="iu-fullname" class="form-control"></div>
                <div class="form-group"><label>CPF (opcional)</label><input type="text" id="iu-cpf" class="form-control" placeholder="000.000.000-00"></div>
                <div class="form-group"><label>Nome de usuário</label><input type="text" id="iu-user" class="form-control" required></div>
                <div class="form-group"><label>E-mail corporativo</label><input type="email" id="iu-email" class="form-control" required></div>
                ${companySelect}
                <div class="form-group"><label>Departamento</label><input type="text" id="iu-dept" class="form-control" required></div>
                ${isLeader?'':`<div class="form-group"><label>Cargo</label>
                    <select id="iu-role" class="form-control">
                        <option value="colaborador">Colaborador</option>
                        <option value="lideranca">Liderança</option>
                        <option value="admin">Administrador</option>
                    </select>
                </div>`}
                <div class="form-group"><label>Equipe</label>
                    <select id="iu-team" class="form-control">
                        ${isLeader?'':'<option value="">Sem Equipe (padrão)</option>'}
                        ${teams.map(t=>`<option value="${t.id}">${t.name}</option>`).join('')}
                    </select>
                </div>
                <div style="display:flex;gap:0.5rem;margin-top:1rem">
                    <button type="submit" class="btn btn-primary" style="flex:1">Gerar convite</button>
                    <button type="button" class="btn btn-secondary" style="flex:1" onclick="App.closeModal()">Cancelar</button>
                </div>
            </form>`;
        document.getElementById('invite-user-form').onsubmit=async(e)=>{
            e.preventDefault();
            const btn=e.target.querySelector('button[type="submit"]'); btn.disabled=true; btn.textContent='Gerando...';
            const fd=new FormData();
            fd.append('username',document.getElementById('iu-user').value);
            fd.append('full_name',document.getElementById('iu-fullname').value);
            fd.append('cpf',document.getElementById('iu-cpf').value);
            fd.append('email',document.getElementById('iu-email').value);
            fd.append('department',document.getElementById('iu-dept').value);
            const roleEl=document.getElementById('iu-role'); if(roleEl) fd.append('role',roleEl.value);
            const tid=document.getElementById('iu-team').value; if(tid) fd.append('team_id',tid);
            const companyEl=document.getElementById('iu-company'); if(companyEl) fd.append('company_id',companyEl.value);
            const res=await fetch('/admin/users/invite',{method:'POST',headers:this.apiHeaders(),body:fd});
            const data=await res.json();
            if(res.ok){
                this.closeModal();
                if(isLeader) this.renderLeaderDashboard(); else this.renderAdminUsers();
                this.showCopyLinkModal('Convite Gerado ✓','Envie este link para o novo usuário:',data.invite_link);
            }
            else{alert(data.detail||'Erro ao gerar convite.');btn.disabled=false;btn.textContent='Gerar convite';}
        };
        modal.classList.remove('hidden');
    },

    async showBulkImportModal() {
        const modal=document.getElementById('modal-container'), body=document.getElementById('modal-body');
        body.className='';
        const companySelect = await this._companySelectHtml('bi-company');
        const templateCsv='username,email,department,role,team\r\njoao.silva,joao.silva@geobiogas.tech,Operações,usuario,\r\n';
        body.innerHTML=`<h3 style="margin-bottom:0.5rem;color:var(--primary)">Importar Usuários (CSV)</h3>
            <p style="color:var(--text-dim);font-size:0.83rem;margin-bottom:1rem">
                Colunas: <code>username,email,department,role,team</code> — só <code>username</code> e <code>email</code> são obrigatórias.
                <a href="#" id="bi-template-link" style="color:var(--primary-light)">Baixar modelo</a>
            </p>
            <form id="bulk-import-form">
                ${companySelect}
                <div class="form-group"><input type="file" id="bi-file" class="form-control" accept=".csv" required></div>
                <div style="display:flex;gap:0.5rem;margin-top:0.5rem">
                    <button type="submit" class="btn btn-primary" style="flex:1">Importar</button>
                    <button type="button" class="btn btn-secondary" style="flex:1" onclick="App.closeModal()">Cancelar</button>
                </div>
            </form>
            <div id="bi-results" style="margin-top:1rem;max-height:260px;overflow-y:auto"></div>`;
        document.getElementById('bi-template-link').onclick=(e)=>{
            e.preventDefault();
            const blob=new Blob(['﻿'+templateCsv], {type:'text/csv;charset=utf-8;'});
            const url=URL.createObjectURL(blob);
            const a=document.createElement('a'); a.href=url; a.download='modelo_importacao_usuarios.csv';
            document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
        };
        document.getElementById('bulk-import-form').onsubmit=async(e)=>{
            e.preventDefault();
            const fileInput=document.getElementById('bi-file');
            if(!fileInput.files[0]) return;
            const btn=e.target.querySelector('button[type="submit"]'); btn.disabled=true; btn.textContent='Importando...';
            const fd=new FormData(); fd.append('file', fileInput.files[0]);
            const companyEl=document.getElementById('bi-company'); if(companyEl) fd.append('company_id',companyEl.value);
            const res=await fetch('/admin/users/bulk-invite',{method:'POST',headers:this.apiHeaders(),body:fd});
            const data=await res.json();
            const resultsEl=document.getElementById('bi-results');
            if(!res.ok){
                resultsEl.innerHTML=`<p style="color:#ef4444;font-size:0.85rem">${data.detail||'Erro ao importar.'}</p>`;
                btn.disabled=false; btn.textContent='Importar';
                return;
            }
            // Sem SMTP configurado nenhum e-mail sai sozinho — o link de cada
            // convite só existia na resposta da API e a tela nunca mostrava,
            // então o admin teria que clicar em "Reenviar" usuário por usuário.
            const withLinks=data.results.filter(r=>r.status==='ok'&&r.invite_link);
            resultsEl.innerHTML=`<p style="font-weight:600;margin-bottom:0.5rem">${data.created} criado(s), ${data.errors} erro(s) de ${data.total} linha(s)</p>` +
                (withLinks.length?`<button type="button" id="bi-download-links" class="btn btn-secondary" style="width:100%;margin-bottom:0.5rem">⬇ Baixar links dos convites (CSV)</button>`:'') +
                data.results.map(r=>`<div style="padding:5px 8px;border-radius:6px;font-size:0.78rem;margin-bottom:3px;background:${r.status==='ok'?'#22c55e18':'#ef444418'};color:${r.status==='ok'?'#16a34a':'#dc2626'}">
                    Linha ${r.line} — ${r.email}: ${r.status==='ok'?'✓ convite criado':'✗ '+r.detail}
                </div>`).join('');
            const dl=document.getElementById('bi-download-links');
            if(dl) dl.onclick=()=>{
                // Separador ";" e uma coluna por informação: com vírgula o Excel em
                // português jogava tudo numa coluna só.
                this._downloadCsv('links_dos_convites.csv',
                    ['Nome completo','Usuário','E-mail','Link de acesso (1º acesso)'],
                    withLinks.map(r=>[r.full_name||'',r.username||'',r.email,r.invite_link]));
            };
            btn.textContent='Importar novamente'; btn.disabled=false;
            if(data.created>0) this.renderAdminUsers();
        };
        modal.classList.remove('hidden');
    },

    async editUserRole(id, currentRole, currentTeam, currentCompany, currentLedTeamIds='') {
        const modal=document.getElementById('modal-container'), body=document.getElementById('modal-body');
        const isSuper = this.user.role === 'super_admin';
        const ledSet = new Set((currentLedTeamIds||'').split(',').filter(x=>x).map(Number));
        const [teamsRes, companies] = await Promise.all([
            fetch('/teams',{headers:this.apiHeaders()}),
            isSuper ? this._fetchCompanies() : Promise.resolve([])
        ]);
        const teams=await teamsRes.json();
        const renderTeamOptions = (companyId) => {
            const filtered = isSuper ? teams.filter(t=>t.company_id===Number(companyId)) : teams;
            return `<option value="">Sem Equipe (padrão)</option>` +
                filtered.map(t=>`<option value="${t.id}" ${currentTeam===t.id?'selected':''}>${t.name}</option>`).join('');
        };
        // Equipes lideradas é independente da equipe-base acima — um líder
        // pode liderar mais de uma equipe ao mesmo tempo (ver App.user.led_team_ids).
        const renderLedTeamsChecklist = (companyId) => {
            const filtered = isSuper ? teams.filter(t=>t.company_id===Number(companyId)) : teams;
            return filtered.map(t=>`<label style="display:flex;align-items:center;gap:6px;padding:3px 0;font-size:0.88rem;font-weight:400">
                <input type="checkbox" class="e-led-team" value="${t.id}" ${ledSet.has(t.id)?'checked':''}>${t.name}
            </label>`).join('') || `<p style="color:var(--text-dim);font-size:0.85rem;margin:0">Nenhuma equipe nesta empresa ainda.</p>`;
        };
        body.className='';
        body.innerHTML=`<h3 style="margin-bottom:1rem;color:var(--primary)">Alterar cargo</h3>
            <form id="role-form">
                ${isSuper?`<div class="form-group"><label>Empresa</label>
                    <select id="e-company" class="form-control">
                        ${companies.map(c=>`<option value="${c.id}" ${currentCompany===c.id?'selected':''}>${c.name}</option>`).join('')}
                    </select>
                </div>`:''}
                <div class="form-group"><label>Cargo</label>
                    <select id="e-role" class="form-control">
                        <option value="colaborador" ${currentRole==='colaborador'?'selected':''}>Colaborador</option>
                        <option value="lideranca"   ${currentRole==='lideranca'?'selected':''}>Liderança</option>
                        <option value="admin"       ${currentRole==='admin'?'selected':''}>Administrador</option>
                    </select>
                </div>
                <div class="form-group"><label>Equipe</label>
                    <select id="e-team" class="form-control">
                        ${renderTeamOptions(currentCompany)}
                    </select>
                </div>
                <div class="form-group" id="e-led-teams-group" style="${currentRole==='lideranca'?'':'display:none'}">
                    <label>Equipes lideradas</label>
                    <div id="e-led-teams-list" style="max-height:160px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;padding:8px 10px">
                        ${renderLedTeamsChecklist(currentCompany)}
                    </div>
                </div>
                <div style="display:flex;gap:0.5rem;margin-top:1rem">
                    <button type="submit" class="btn btn-primary" style="flex:1">Salvar</button>
                    <button type="button" class="btn btn-secondary" style="flex:1" onclick="App.closeModal()">Cancelar</button>
                </div>
            </form>`;
        if(isSuper){
            document.getElementById('e-company').onchange=(e)=>{
                document.getElementById('e-team').innerHTML=renderTeamOptions(e.target.value);
                document.getElementById('e-led-teams-list').innerHTML=renderLedTeamsChecklist(e.target.value);
            };
        }
        document.getElementById('e-role').onchange=(e)=>{
            document.getElementById('e-led-teams-group').style.display = e.target.value==='lideranca' ? '' : 'none';
        };
        document.getElementById('role-form').onsubmit=async(e)=>{
            e.preventDefault();
            const fd=new FormData();
            const role=document.getElementById('e-role').value;
            fd.append('role',role);
            const tid=document.getElementById('e-team').value; if(tid) fd.append('team_id',tid);
            const companyEl=document.getElementById('e-company'); if(companyEl) fd.append('company_id',companyEl.value);
            if(role==='lideranca'){
                const ids=[...document.querySelectorAll('.e-led-team:checked')].map(el=>el.value);
                fd.append('led_team_ids', ids.join(','));
            }
            const res=await fetch(`/admin/users/${id}/role`,{method:'POST',headers:this.apiHeaders(),body:fd});
            if(!res.ok){alert((await res.json()).detail);return;}
            this.closeModal(); this.renderAdminUsers();
        };
        modal.classList.remove('hidden');
    },

    async deleteUser(id, username) {
        if(!confirm(`Excluir o usuário "${username}"? Esta ação não pode ser desfeita.`)) return;
        const res=await fetch(`/admin/users/${id}`,{method:'DELETE',headers:this.apiHeaders()});
        if(res.ok) this.renderAdminUsers();
        else alert((await res.json()).detail||'Erro ao excluir.');
    },

    async triggerPasswordReset(id, username) {
        if(!confirm(`Resetar a senha de "${username}" para a senha padrão?`)) return;
        const res=await fetch(`/admin/users/${id}/reset-password`,{method:'POST',headers:this.apiHeaders()});
        const data=await res.json();
        if(res.ok) this.showCopyLinkModal('Senha Resetada ✓',`A senha de ${username} já virou <strong>Mudar@123*</strong> — pode avisar direto por essa. Se preferir mandar um link em vez disso, aqui está:`,data.reset_link);
        else alert(data.detail||'Erro ao resetar.');
    },

    async renderAdminInvites() {
        this._resetContainerStyles();
        const container=document.getElementById('app-container');
        container.innerHTML=this.sectionHeader({title:'Convites & Logs',actionLabel:'↻ Atualizar',actionFn:'App.renderAdminInvites()'})+`
            <div style="margin-bottom:0.75rem"><input type="text" id="f-search" class="form-control" placeholder="🔍 Buscar por nome ou e-mail (procura em todos)..." style="max-width:360px"></div>
            <div id="f-chips" style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:1rem"></div>
            <div class="card" style="overflow-x:auto;padding:0">
                <table id="inv-table">
                    <thead><tr><th>Usuário</th><th>Status</th><th>Convidado por</th><th>Expira</th><th>Log</th><th>Ações</th></tr></thead>
                    <tbody><tr><td colspan="6" class="loader">Carregando</td></tr></tbody>
                </table>
            </div>`;
        const res=await fetch('/admin/invites',{headers:this.apiHeaders()});
        this._iData=await res.json();
        this._filterState('invites','enviado');
        this._wireSearch('invites', this._paintInvites);
        this._paintInvites();
    },

    _paintInvites() {
        const invites=this._iData||[];
        document.getElementById('f-chips').innerHTML=this._filterBarHtml('invites', invites);
        const tbody=document.querySelector('#inv-table tbody');
        const list=this._visibleItems('invites', invites);
        if(!list.length){tbody.innerHTML='<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">📬</div><p>Nenhum convite nesta lista.</p></div></td></tr>';return;}
        tbody.innerHTML=list.map(i=>{
            const g=this._userGroup(i.status);
            const expira=i.invite_expires_at?new Date(i.invite_expires_at).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'}):'—';
            return `<tr>
                <td><strong>${i.username}</strong>${i.full_name?` <small style="color:var(--text-dim)">(${i.full_name})</small>`:''}<br><small style="color:var(--text-dim)">${i.email}</small></td>
                <td>${this.statusBadge(i.status)}</td>
                <td style="font-size:0.82rem">${i.invited_by||'—'}</td>
                <td style="font-size:0.82rem">${g==='ativo'?'—':expira}</td>
                <td style="font-size:0.78rem;color:var(--text-dim)">${i.last_email_status||'—'}</td>
                <td><div style="display:flex;gap:4px;flex-wrap:wrap">
                    ${g!=='ativo'&&g!=='desligado'?this.actionBtn('Reenviar',`App.adminAction(${i.id},'resend_invite')`):''}
                    ${i.status!=='ativo'&&g!=='desligado'?this.actionBtn('Ativar',`App.adminAction(${i.id},'activate_manual')`,'success'):''}
                    ${i.status!=='ativo'&&i.status!=='convite_expirado'&&g!=='desligado'?this.actionBtn('Cancelar',`App.adminAction(${i.id},'cancel_invite')`,'danger'):''}
                </div></td>
            </tr>`;
        }).join('');
    },

    async adminAction(id, action) {
        if(!confirm('Confirmar ação?')) return;
        const res=await fetch(`/admin/users/${id}/${action}`,{method:'POST',headers:this.apiHeaders()});
        const data=await res.json();
        if(res.ok){
            if(action==='resend_invite'&&data.invite_link) this.showCopyLinkModal('Novo Convite Gerado','Envie este link para o usuário:',data.invite_link);
            else alert('Ação concluída!');
            this.renderAdminInvites();
        } else alert(data.detail||'Erro ao executar ação.');
    },

    async renderAdminTeams() {
        this._resetContainerStyles();
        const isSuper = this.user.role === 'super_admin';
        const container=document.getElementById('app-container');
        container.innerHTML=this.sectionHeader({title:'Gestão de Equipes',actionLabel:'+ Nova Equipe',actionFn:'App.showCreateTeamModal()'})+`
            <div class="card" style="overflow-x:auto;padding:0">
                <table id="t-table">
                    <thead><tr><th>Nome</th>${isSuper?'<th>Empresa</th>':''}<th>Descrição</th><th>Líder(es)</th><th>Membros</th></tr></thead>
                    <tbody><tr><td colspan="${isSuper?5:4}" class="loader">Carregando</td></tr></tbody>
                </table>
            </div>`;
        const [res, companies] = await Promise.all([
            fetch('/teams',{headers:this.apiHeaders()}),
            isSuper ? this._fetchCompanies() : Promise.resolve([])
        ]);
        const teams=await res.json();
        const companyName = id => (companies.find(c=>c.id===id)||{}).name || '—';
        const tbody=document.querySelector('#t-table tbody'); tbody.innerHTML='';
        if(!teams.length){tbody.innerHTML=`<tr><td colspan="${isSuper?5:4}"><div class="empty-state"><div class="empty-icon">🏢</div><p>Nenhuma equipe criada.</p></div></td></tr>`;return;}
        teams.forEach(t=>{
            const members=t.members||[];
            const leaders=t.leaders||[];
            tbody.innerHTML+=`<tr>
                <td style="vertical-align:top"><strong>${t.name}</strong></td>
                ${isSuper?`<td style="font-size:0.82rem;color:var(--text-dim);vertical-align:top">${companyName(t.company_id)}</td>`:''}
                <td style="font-size:0.85rem;color:var(--text-dim);vertical-align:top">${t.description||'—'}</td>
                <td style="font-size:0.85rem;vertical-align:top">
                    ${leaders.length?leaders.map(l=>`<span style="display:block;white-space:nowrap">👑 ${l.username}</span>`).join(''):'<span style="color:var(--text-dim)">—</span>'}
                </td>
                <td style="font-size:0.85rem">
                    <div style="font-weight:600;margin-bottom:${members.length?'6px':'0'}">${members.length} membro${members.length!==1?'s':''}</div>
                    ${members.length?`<div style="display:flex;flex-wrap:wrap;gap:4px">${members.map(m=>`<span title="${m.email}" style="padding:2px 9px;background:var(--bg-main);border:1px solid var(--border);border-radius:20px;font-size:0.75rem;white-space:nowrap">${m.username}</span>`).join('')}</div>`:''}
                </td>
            </tr>`;
        });
    },

    async showCreateTeamModal() {
        const modal=document.getElementById('modal-container'), body=document.getElementById('modal-body');
        const companySelect = await this._companySelectHtml('t-company');
        let emails=[];
        const renderChips=()=>{
            const el=document.getElementById('chips'); if(!el)return;
            el.innerHTML=emails.map((e,i)=>`<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 10px;background:rgba(37,99,235,.08);border:1px solid rgba(37,99,235,.2);border-radius:20px;font-size:0.78rem;margin:2px">${e} <a href="#" onclick="event.preventDefault();App._removeEmail(${i})" style="color:var(--primary-light);font-weight:700;text-decoration:none;line-height:1">×</a></span>`).join('');
        };
        App._removeEmail=(i)=>{emails.splice(i,1);renderChips();};
        body.className='';
        body.innerHTML=`<h3 style="margin-bottom:1rem;color:var(--primary)">Nova Equipe</h3>
            <form id="team-form">
                <div class="form-group"><label>Nome da equipe</label><input type="text" id="t-name" class="form-control" required></div>
                ${companySelect}
                <div class="form-group"><label>Líder (e-mail)</label><input type="email" id="t-admin" class="form-control" required></div>
                <div class="form-group"><label>Descrição</label><textarea id="t-desc" class="form-control" rows="2"></textarea></div>
                <div class="form-group">
                    <label>Membros</label>
                    <div style="display:flex;gap:0.5rem;margin-bottom:0.5rem">
                        <input type="email" id="t-email-input" class="form-control" placeholder="e-mail@geobiogas.tech">
                        <button type="button" onclick="App._addTeamEmail()" style="padding:0 14px;border-radius:8px;background:var(--primary-light);color:white;border:none;cursor:pointer;font-size:0.85rem;white-space:nowrap;font-family:Outfit,sans-serif">Adicionar</button>
                    </div>
                    <div id="chips" style="display:flex;flex-wrap:wrap;gap:2px;min-height:28px"></div>
                </div>
                <div style="display:flex;gap:0.5rem;margin-top:1rem">
                    <button type="submit" class="btn btn-primary" style="flex:1">Criar equipe</button>
                    <button type="button" class="btn btn-secondary" style="flex:1" onclick="App.closeModal()">Cancelar</button>
                </div>
            </form>`;
        App._addTeamEmail=()=>{const input=document.getElementById('t-email-input');const val=input.value.trim();if(val&&val.includes('@')&&!emails.includes(val)){emails.push(val);input.value='';renderChips();}};
        document.getElementById('t-email-input').onkeypress=(e)=>{if(e.key==='Enter'){e.preventDefault();App._addTeamEmail();}};
        document.getElementById('team-form').onsubmit=async(e)=>{
            e.preventDefault();
            const btn=e.target.querySelector('button[type="submit"]'); btn.disabled=true; btn.textContent='Salvando...';
            const fd=new FormData();
            fd.append('name',document.getElementById('t-name').value);
            fd.append('team_admin_email',document.getElementById('t-admin').value);
            fd.append('description',document.getElementById('t-desc').value);
            if(emails.length) fd.append('emails',emails.join(','));
            const companyEl=document.getElementById('t-company'); if(companyEl) fd.append('company_id',companyEl.value);
            const res=await fetch('/teams',{method:'POST',headers:this.apiHeaders(),body:fd});
            if(res.ok){this.closeModal();this.renderAdminTeams();}
            else{alert((await res.json()).detail||'Erro ao criar equipe.');btn.disabled=false;btn.textContent='Criar equipe';}
        };
        modal.classList.remove('hidden');
    },

    /* ════════════════════════════════════════
       CURSOS — nível de topo (sem Trilha por cima)
    ════════════════════════════════════════ */
    async renderAdminCourses() {
        this._resetContainerStyles(); this.currentCourse=null;
        // Curso é global (mesmo catálogo pra todas as empresas) — só
        // super_admin cria/edita/exclui; admin/lideranca só navegam pra
        // saber o que matricular na própria gente.
        const isSuper = this.user.role === 'super_admin';
        const container=document.getElementById('app-container');
        container.innerHTML=this.sectionHeader(isSuper?{title:'Cursos',actionLabel:'+ Novo Curso',actionFn:'App.showCreateCourseModal()'}:{title:'Cursos'})+
            `<div style="margin-bottom:1rem"><input type="text" id="c-search" class="form-control" placeholder="🔍 Buscar por título..." style="max-width:320px"></div>
            <div id="courses-wrapper"><div class="loader">Carregando</div></div>`;
        const res = await fetch('/courses',{headers:this.apiHeaders()});
        const courses=await res.json();
        this._coursesCache = courses; // usado por showEditCourseModal pra não passar 10 parâmetros no onclick
        const wrapper=document.getElementById('courses-wrapper'); wrapper.innerHTML='';
        if(!courses.length){wrapper.innerHTML='<div class="empty-state"><div class="empty-icon">📖</div><p>Nenhum curso criado ainda.</p></div>';return;}
        document.getElementById('c-search').oninput=(e)=>{
            const q=e.target.value.trim().toLowerCase();
            document.querySelectorAll('#courses-wrapper [data-search]').forEach(el=>{
                el.style.display = el.dataset.search.includes(q) ? '' : 'none';
            });
        };
        courses.forEach(c=>{
            wrapper.innerHTML+=`<div class="card" data-search="${c.title.toLowerCase()}" style="margin-bottom:0.75rem;display:flex;justify-content:space-between;align-items:center;gap:1rem">
                <div style="flex:1;min-width:0">
                    <h3 style="margin:0 0 0.2rem;font-size:1rem;color:var(--primary)">${c.title}${c.is_standard_training?' <span style="font-size:0.65rem;font-weight:700;color:var(--primary-light);background:rgba(37,99,235,.1);padding:2px 8px;border-radius:20px;vertical-align:middle">PADRÃO</span>':''}</h3>
                    <p style="color:var(--text-dim);font-size:0.83rem;margin:0">${c.description||'Sem descrição.'}</p>
                </div>
                <div style="display:flex;gap:6px;flex-shrink:0">
                    ${isSuper?this.actionBtn('✏️ Editar',`App.showEditCourseModal(${c.id})`):''}
                    ${isSuper?this.actionBtn('🗑',`App.deleteCourse(${c.id},'${c.title.replace(/'/g,"\\'")}')`, 'danger'):''}
                    ${this.actionBtn('Módulos →',`App.renderAdminModules(${c.id},'${c.title.replace(/'/g,"\\'")}')`, 'primary')}
                </div>
            </div>`;
        });
    },

    async _courseModal(course, isEdit) {
        course = course || {};
        const modal=document.getElementById('modal-container'), body=document.getElementById('modal-body');
        body.className='';
        const style = course.certificate_style || 'default';
        body.innerHTML=`<h3 style="margin-bottom:1rem;color:var(--primary)">${isEdit?'Editar':'Novo'} Curso</h3>
            <form id="cform">
                <div class="form-group"><label>Título</label><input type="text" id="c-title" class="form-control" value="${(course.title||'').replace(/"/g,'&quot;')}" required></div>
                <div class="form-group"><label>Descrição</label><textarea id="c-desc" class="form-control" rows="3">${course.description||''}</textarea></div>
                <div class="form-group" style="display:flex;gap:8px;align-items:center">
                    <input type="checkbox" id="c-std" ${course.is_standard_training?'checked':''} style="width:16px;height:16px;accent-color:var(--primary-light)">
                    <label style="margin:0;font-size:0.88rem">Treinamento obrigatório padronizado</label>
                </div>
                <div class="form-group"><label>Validade do certificado (meses)</label><input type="number" id="c-val" class="form-control" value="${course.validity_months||''}" placeholder="Padrão: 12"></div>
                <div class="form-group"><label>Carga horária (horas)</label><input type="number" id="c-workload" class="form-control" value="${course.workload_hours||''}" placeholder="Ex: 8"></div>
                <div class="form-group"><label>Template de certificado (opcional)</label><input type="file" id="c-cert" class="form-control" accept="image/*"></div>
                <p style="font-size:0.78rem;color:var(--text-dim);margin:1rem 0 0.4rem">Modelo de certificado:</p>
                <div class="form-group"><label>Estilo</label>
                    <select id="c-cert-style" class="form-control">
                        <option value="default" ${style==='default'?'selected':''}>Padrão (ondas)</option>
                        <option value="nr" ${style==='nr'?'selected':''}>NR (selo amarelo + conteúdo programático em página própria)</option>
                    </select>
                </div>
                <div class="form-group"><label>Instrutor/Responsável (modelo NR)</label><input type="text" id="c-instr-name" class="form-control" value="${course.instructor_name||''}" placeholder="Ex: Maiara Martins"></div>
                <div class="form-group"><label>Cargo do instrutor (modelo NR)</label><input type="text" id="c-instr-role" class="form-control" value="${course.instructor_role||''}" placeholder="Ex: Instrutor/Responsável técnico"></div>
                <div class="form-group"><label>Registro profissional (modelo NR)</label><input type="text" id="c-instr-reg" class="form-control" value="${course.instructor_registration||''}" placeholder="Ex: Registro 0028944/PR"></div>
                <div class="form-group"><label>Conteúdo programático (modelo NR — um tópico por linha)</label><textarea id="c-topics" class="form-control" rows="4" placeholder="Introdução a NR-17&#10;Conceitos básicos de ergonomia&#10;...">${course.content_topics||''}</textarea></div>
                <div style="display:flex;gap:0.5rem;margin-top:1rem">
                    <button type="submit" class="btn btn-primary" style="flex:1">${isEdit?'Salvar':'Criar'}</button>
                    <button type="button" class="btn btn-secondary" style="flex:1" onclick="App.closeModal()">Cancelar</button>
                </div>
            </form>`;
        document.getElementById('cform').onsubmit=async(e)=>{
            e.preventDefault(); const fd=new FormData();
            fd.append('title',document.getElementById('c-title').value);
            fd.append('description',document.getElementById('c-desc').value);
            fd.append('is_standard_training',document.getElementById('c-std').checked);
            const val=document.getElementById('c-val').value; if(val) fd.append('validity_months',val);
            const workload=document.getElementById('c-workload').value; if(workload) fd.append('workload_hours',workload);
            const certFile=document.getElementById('c-cert').files[0]; if(certFile) fd.append('certificate_template',certFile);
            fd.append('certificate_style',document.getElementById('c-cert-style').value);
            fd.append('instructor_name',document.getElementById('c-instr-name').value);
            fd.append('instructor_role',document.getElementById('c-instr-role').value);
            fd.append('instructor_registration',document.getElementById('c-instr-reg').value);
            fd.append('content_topics',document.getElementById('c-topics').value);
            await fetch(isEdit?`/courses/${course.id}`:'/courses',{method:isEdit?'PUT':'POST',headers:this.apiHeaders(),body:fd});
            this.closeModal(); this.renderAdminCourses();
        };
        modal.classList.remove('hidden');
    },
    showCreateCourseModal()  { this._courseModal(null,false); },
    showEditCourseModal(id)  { this._courseModal((this._coursesCache||[]).find(c=>c.id===id),true); },
    async deleteCourse(id, title) {
        if(!confirm(`Excluir o curso "${title}"?\nTodos os módulos serão removidos.`)) return;
        await fetch(`/courses/${id}`,{method:'DELETE',headers:this.apiHeaders()});
        this.renderAdminCourses();
    },

    async renderAdminModules(courseId, courseTitle) {
        this._resetContainerStyles(); this.currentCourse={id:courseId,title:courseTitle};
        const isSuper = this.user.role === 'super_admin';
        const container=document.getElementById('app-container');
        container.innerHTML=this.sectionHeader({
            title:`Módulos — ${courseTitle}`,
            backLabel:'Cursos',backFn:'App.renderAdminCourses()',
            ...(isSuper?{actionLabel:'+ Novo Módulo',actionFn:`App.showModuleUpload(${courseId},'${courseTitle.replace(/'/g,"\\'")}')`}:{}),
            breadcrumbs:[{label:'Cursos',fn:'App.renderAdminCourses()'},{label:courseTitle}]
        })+`
        <div id="modules-wrapper"><div class="loader">Carregando</div></div>
        <div class="card hidden" id="module-upload-card" style="margin-top:2rem;border-top:3px solid var(--primary-light)">
            <h3 id="module-upload-title" style="margin-bottom:1.5rem;color:var(--primary)">Novo Módulo</h3>
            <form id="module-upload-form">
                <input type="hidden" id="m-course-id">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem">
                    <div>
                        <div class="form-group"><label>Título (opcional)</label><input type="text" id="m-title" class="form-control" placeholder="Em branco vira &quot;Módulo N&quot;"></div>
                        <div class="form-group"><label>Descrição</label><textarea id="m-desc" class="form-control" rows="3"></textarea></div>
                        <div class="form-group"><label>Ordem</label><input type="number" id="m-order" class="form-control" value="1" required></div>
                    </div>
                    <div>
                        <div class="form-group"><label>Vídeo (.mp4 / .mov)</label><input type="file" id="m-video" class="form-control" accept="video/*" required></div>
                        <div class="form-group"><label>Thumbnail (opcional)</label><input type="file" id="m-thumb" class="form-control" accept="image/*"></div>
                    </div>
                </div>
                <div class="progress-track" id="m-prog-wrap" style="display:none;margin-top:0.5rem"><div class="progress-fill" id="m-prog-bar" style="width:0%"></div></div>
                <p id="m-status" style="font-size:0.83rem;color:var(--text-dim);text-align:center;margin-top:0.4rem;min-height:1.2em"></p>
                <div style="display:flex;gap:0.5rem;margin-top:0.75rem">
                    <button type="submit" id="btn-upload-module" class="btn btn-primary" style="flex:1">Fazer upload</button>
                    <button type="button" class="btn btn-secondary" style="flex:1" onclick="document.getElementById('module-upload-card').classList.add('hidden')">Cancelar</button>
                </div>
            </form>
        </div>
        <div id="quiz-editor-section" class="card hidden" style="margin-top:2rem"></div>`;
        const res=await fetch(`/courses/${courseId}/modules`,{headers:this.apiHeaders()}); const modules=await res.json();
        const wrapper=document.getElementById('modules-wrapper'); wrapper.innerHTML='';
        if(!modules.length){wrapper.innerHTML='<div class="empty-state"><div class="empty-icon">🎬</div><p>Nenhum módulo neste curso ainda.</p></div>';}
        modules.forEach(m=>{
            wrapper.innerHTML+=`<div class="card" style="margin-bottom:0.75rem;display:flex;justify-content:space-between;align-items:center;gap:1rem">
                <div style="flex:1;min-width:0">
                    <span style="font-size:0.7rem;color:var(--text-dim);font-weight:700;text-transform:uppercase;letter-spacing:0.07em">Módulo ${m.order||'—'}</span>
                    <h4 style="margin:0.15rem 0 0;font-size:0.95rem">${m.title}</h4>
                </div>
                <div style="display:flex;gap:6px;flex-shrink:0">
                    ${m.video_url?this.actionBtn('▶ Testar vídeo',`App.previewModuleVideo('${m.video_url}','${m.title.replace(/'/g,"\\'")}')`,'primary'):'<span style="font-size:0.75rem;color:#ef4444">sem vídeo</span>'}
                    ${isSuper?this.actionBtn('✏️',`App.showEditModuleModal(${m.id},'${m.title.replace(/'/g,"\\'")}','${(m.description||'').replace(/'/g,"\\'")}',${m.order||1})`):''}
                    ${isSuper?this.actionBtn('🗑',`App.deleteModule(${m.id},'${m.title.replace(/'/g,"\\'")}',${courseId})`,'danger'):''}
                    ${isSuper?this.actionBtn('🎮 Quiz',`App.openQuizEditor(${m.id},'${m.video_url}')`):''}
                </div>
            </div>`;
        });
        this.bindModuleForm();
    },

    showEditModuleModal(id, title, desc, order) {
        const modal=document.getElementById('modal-container'), body=document.getElementById('modal-body');
        body.className='';
        body.innerHTML=`<h3 style="margin-bottom:0.5rem;color:var(--primary)">Editar Módulo</h3>
            <form id="emod-form">
                <div class="form-group"><label>Título (opcional)</label><input type="text" id="em-title" class="form-control" value="${title}" placeholder="Em branco vira &quot;Módulo N&quot;"></div>
                <div class="form-group"><label>Descrição</label><textarea id="em-desc" class="form-control" rows="3">${desc}</textarea></div>
                <div class="form-group"><label>Ordem</label><input type="number" id="em-order" class="form-control" value="${order}"></div>
                <div class="form-group"><label>Trocar vídeo (opcional)</label><input type="file" id="em-video" class="form-control" accept="video/*">
                    <small style="color:var(--text-dim);font-size:0.76rem">Deixe em branco pra manter o vídeo atual. Enviando um novo, ele substitui o de agora — quiz e progresso dos alunos nesse módulo continuam intactos.</small>
                </div>
                <div class="progress-track" id="em-prog-wrap" style="display:none;margin-top:0.5rem"><div class="progress-fill" id="em-prog-bar" style="width:0%"></div></div>
                <p id="em-status" style="font-size:0.83rem;color:var(--text-dim);text-align:center;margin-top:0.4rem;min-height:1.2em"></p>
                <div style="display:flex;gap:0.5rem;margin-top:1rem">
                    <button type="submit" id="btn-save-module" class="btn btn-primary" style="flex:1">Salvar</button>
                    <button type="button" class="btn btn-secondary" style="flex:1" onclick="App.closeModal()">Cancelar</button>
                </div>
            </form>`;
        document.getElementById('emod-form').onsubmit=async(e)=>{
            e.preventDefault();
            const btn=document.getElementById('btn-save-module'), status=document.getElementById('em-status');
            const file=document.getElementById('em-video').files[0];
            btn.disabled=true; btn.textContent='Salvando...';
            const fd=new FormData();
            fd.append('title',document.getElementById('em-title').value);
            fd.append('description',document.getElementById('em-desc').value);
            fd.append('order',document.getElementById('em-order').value);
            try{
                if(file){
                    document.getElementById('em-prog-wrap').style.display='block';
                    status.textContent='Enviando vídeo novo...';
                    status.style.color='';
                    const initRes=await fetch('/modules/upload/init?filename='+encodeURIComponent(file.name),{method:'POST',headers:this.apiHeaders()});
                    if(!initRes.ok) throw new Error(await this._errorDetail(initRes,'Não foi possível iniciar o upload.'));
                    const{upload_id}=await initRes.json();
                    const chunkSize=5*1024*1024, totalChunks=Math.ceil(file.size/chunkSize);
                    for(let i=0;i<totalChunks;i++){
                        const chunk=file.slice(i*chunkSize,Math.min((i+1)*chunkSize,file.size));
                        const cfd=new FormData(); cfd.append('upload_id',upload_id); cfd.append('filename',file.name); cfd.append('chunk_index',i); cfd.append('chunk',chunk);
                        const chunkRes=await fetch('/modules/upload/chunk',{method:'POST',headers:this.apiHeaders(),body:cfd});
                        if(!chunkRes.ok) throw new Error(await this._errorDetail(chunkRes,'Falha ao enviar parte do vídeo.'));
                        const pct=Math.round(((i+1)/totalChunks)*100);
                        document.getElementById('em-prog-bar').style.width=pct+'%';
                        status.textContent=`Enviando vídeo novo... ${pct}%`;
                    }
                    fd.append('upload_id',upload_id); fd.append('filename',file.name);
                    status.textContent='Finalizando...';
                }
                const saveRes=await fetch(`/modules/${id}`,{method:'PUT',headers:this.apiHeaders(),body:fd});
                if(!saveRes.ok) throw new Error(await this._errorDetail(saveRes,'Não foi possível salvar o módulo.'));
                const saved=await saveRes.json();
                if(file && !saved.video_url) throw new Error('O módulo foi salvo, mas o vídeo novo não chegou a ser gravado. Tente enviar de novo.');
                this.closeModal(); this.renderAdminModules(this.currentCourse.id,this.currentCourse.title);
            }catch(err){
                status.textContent='⚠️ '+(err.message||'Erro ao salvar. Tente novamente.');
                status.style.color='#ef4444';
                btn.disabled=false; btn.textContent='Salvar';
            }
        };
        modal.classList.remove('hidden');
    },

    async deleteModule(id, title, courseId) {
        if(!confirm(`Excluir o módulo "${title}"?`)) return;
        await fetch(`/modules/${id}`,{method:'DELETE',headers:this.apiHeaders()});
        this.renderAdminModules(courseId,this.currentCourse.title);
    },

    showModuleUpload(courseId, courseTitle) {
        const card=document.getElementById('module-upload-card');
        card.classList.remove('hidden');
        document.getElementById('m-course-id').value=courseId;
        document.getElementById('module-upload-title').textContent=`Novo Módulo em: ${courseTitle}`;
        card.scrollIntoView({behavior:'smooth',block:'start'});
    },

    // Extrai a mensagem de erro do backend (ou um texto genérico) de uma
    // resposta não-2xx — usado em todo upload em pedaços, pra nunca deixar
    // um chunk falhar em silêncio e o módulo terminar sem vídeo nenhum.
    async _errorDetail(res, fallback) {
        try{ const d=await res.json(); return d.detail || fallback; }catch(e){ return fallback; }
    },

    bindModuleForm() {
        document.getElementById('module-upload-form').onsubmit=async(e)=>{
            e.preventDefault();
            const btn=document.getElementById('btn-upload-module'), status=document.getElementById('m-status');
            const file=document.getElementById('m-video').files[0], thumb=document.getElementById('m-thumb').files[0];
            const courseId=document.getElementById('m-course-id').value;
            btn.disabled=true; btn.textContent='Enviando...';
            document.getElementById('m-prog-wrap').style.display='block';
            status.textContent='Iniciando upload...';
            status.style.color='';
            try{
                const initRes=await fetch('/modules/upload/init?filename='+encodeURIComponent(file.name),{method:'POST',headers:this.apiHeaders()});
                if(!initRes.ok) throw new Error(await this._errorDetail(initRes,'Não foi possível iniciar o upload.'));
                const{upload_id}=await initRes.json();
                const chunkSize=5*1024*1024, totalChunks=Math.ceil(file.size/chunkSize);
                for(let i=0;i<totalChunks;i++){
                    const chunk=file.slice(i*chunkSize,Math.min((i+1)*chunkSize,file.size));
                    const fd=new FormData(); fd.append('upload_id',upload_id); fd.append('filename',file.name); fd.append('chunk_index',i); fd.append('chunk',chunk);
                    const chunkRes=await fetch('/modules/upload/chunk',{method:'POST',headers:this.apiHeaders(),body:fd});
                    // Sem checar isso, um chunk rejeitado (ex.: estourou o limite de
                    // tamanho, e o servidor já apagou o arquivo temporário) passava
                    // batido — a barra ia até 100% e o módulo era criado sem vídeo.
                    if(!chunkRes.ok) throw new Error(await this._errorDetail(chunkRes,'Falha ao enviar parte do vídeo.'));
                    const pct=Math.round(((i+1)/totalChunks)*100);
                    document.getElementById('m-prog-bar').style.width=pct+'%';
                    status.textContent=`Enviando... ${pct}%`;
                }
                status.textContent='Finalizando...';
                const finalFd=new FormData();
                finalFd.append('title',document.getElementById('m-title').value);
                finalFd.append('description',document.getElementById('m-desc').value);
                finalFd.append('order',document.getElementById('m-order').value);
                finalFd.append('upload_id',upload_id); finalFd.append('filename',file.name);
                if(thumb) finalFd.append('thumbnail',thumb);
                const finalRes=await fetch(`/courses/${courseId}/modules`,{method:'POST',headers:this.apiHeaders(),body:finalFd});
                if(!finalRes.ok) throw new Error(await this._errorDetail(finalRes,'Não foi possível criar o módulo.'));
                const created=await finalRes.json();
                if(!created.video_url) throw new Error('O módulo foi criado, mas o vídeo não chegou a ser salvo. Edite o módulo e tente enviar de novo.');
                status.textContent='✓ Upload concluído!';
                setTimeout(()=>this.renderAdminModules(courseId,this.currentCourse.title),1000);
            }catch(err){
                status.textContent='⚠️ '+(err.message||'Erro no upload. Tente novamente.');
                status.style.color='#ef4444';
                btn.disabled=false; btn.textContent='Fazer upload';
            }
        };
    },

    // Deixa o admin conferir se o vídeo enviado realmente toca no navegador
    // — sem isso, um upload com problema (codec incompatível, arquivo
    // incompleto) só é descoberto quando um aluno reclamar dias depois.
    previewModuleVideo(videoUrl, title) {
        const modal=document.getElementById('modal-container'), body=document.getElementById('modal-body');
        modal.classList.remove('hidden');
        body.className='modal-player';
        body.innerHTML=`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem">
                <h3 style="margin:0;font-size:1rem;color:white;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:80%">🔍 Testando: ${title}</h3>
                <button onclick="App.closeModal()" style="background:rgba(255,255,255,.12);border:none;cursor:pointer;width:30px;height:30px;border-radius:50%;color:white;font-size:1.1rem;display:flex;align-items:center;justify-content:center;flex-shrink:0">×</button>
            </div>
            <video id="preview-video" src="${videoUrl}" controls autoplay style="width:100%;display:block;max-height:68vh;background:#000;border-radius:10px"></video>
            <p id="preview-status" style="color:rgba(255,255,255,.6);font-size:0.82rem;text-align:center;margin-top:0.75rem">Carregando vídeo...</p>`;
        const video=document.getElementById('preview-video'), status=document.getElementById('preview-status');
        video.onloadeddata=()=>{ status.textContent='✓ Vídeo carregou e está tocando normalmente.'; status.style.color='#86efac'; };
        video.onerror=()=>{ status.textContent='⚠️ O navegador não conseguiu tocar esse vídeo — provavelmente o formato/codec não é compatível (ex.: .mkv ou .mov com codec incomum). Reenvie em .mp4 (H.264).'; status.style.color='#fca5a5'; };
    },

    openQuizEditor(moduleId, videoUrl) {
        const sec=document.getElementById('quiz-editor-section'); sec.classList.remove('hidden');
        sec.innerHTML=`<h3 style="margin-bottom:1rem;color:var(--primary)">Perguntas deste vídeo</h3>
            <div style="display:flex;gap:2rem;align-items:flex-start;flex-wrap:wrap">
                <div style="flex:1;min-width:260px">
                    <video id="editor-video" src="${videoUrl}" controls style="width:100%;border-radius:8px;background:#000;max-height:280px"></video>
                    <div style="display:flex;gap:0.5rem;margin-top:0.5rem;align-items:center">
                        <button type="button" onclick="document.getElementById('q-time').value=Math.floor(document.getElementById('editor-video').currentTime)" style="padding:5px 12px;border-radius:6px;font-size:0.8rem;cursor:pointer;background:var(--bg-main);border:1px solid var(--border);color:var(--text-main);font-family:Outfit,sans-serif">📌 Marcar momento</button>
                        <input type="number" id="q-time" class="form-control" style="width:90px" placeholder="seg." readonly>
                    </div>
                </div>
                <div style="flex:1.2;min-width:260px;display:flex;flex-direction:column;gap:0.75rem">
                    <div id="q-list"><div class="loader">Carregando</div></div>
                    <form id="quiz-form" style="border-top:1px solid var(--border);padding-top:0.75rem">
                        <div class="form-group"><label>Nova pergunta</label><input type="text" id="q-text" class="form-control" required placeholder="Digite a pergunta"></div>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;margin-bottom:1rem">
                            <input type="text" id="q-a" class="form-control" placeholder="A)" required>
                            <input type="text" id="q-b" class="form-control" placeholder="B)" required>
                            <input type="text" id="q-c" class="form-control" placeholder="C)" required>
                            <input type="text" id="q-d" class="form-control" placeholder="D)" required>
                        </div>
                        <div class="form-group"><label>Opção correta</label>
                            <select id="q-corr" class="form-control"><option>A</option><option>B</option><option>C</option><option>D</option></select>
                        </div>
                        <button type="submit" class="btn btn-primary" style="width:100%">Salvar pergunta</button>
                    </form>
                </div>
            </div>`;
        sec.scrollIntoView({behavior:'smooth'});
        this._renderInlineQuestionList(moduleId);
        document.getElementById('quiz-form').onsubmit=async(e)=>{
            e.preventDefault();
            const payload={text:document.getElementById('q-text').value,option_a:document.getElementById('q-a').value,option_b:document.getElementById('q-b').value,option_c:document.getElementById('q-c').value,option_d:document.getElementById('q-d').value,correct_option:document.getElementById('q-corr').value,timestamp:parseFloat(document.getElementById('q-time').value)||0};
            const res=await fetch(`/modules/${moduleId}/questions`,{method:'POST',headers:this.apiJsonHeaders(),body:JSON.stringify(payload)});
            if(!res.ok){alert(await this._errorDetail(res,'Erro ao salvar pergunta.'));return;}
            e.target.reset(); document.getElementById('q-time').value='';
            this._renderInlineQuestionList(moduleId);
        };
    },

    async _renderInlineQuestionList(moduleId) {
        const res=await fetch(`/admin/modules/${moduleId}/questions`,{headers:this.apiHeaders()});
        const questions=res.ok?await res.json():[];
        const list=document.getElementById('q-list');
        if(!list) return;
        list.innerHTML = questions.length ? questions.map(q=>`
            <div style="background:var(--bg-main);border:1px solid var(--border);border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px">
                <div style="min-width:0">
                    <p style="margin:0;font-size:0.85rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${q.text}</p>
                    <p style="margin:2px 0 0;font-size:0.75rem;color:var(--text-dim)">⏱ ${Math.floor(q.timestamp||0)}s · certa: ${q.correct_option}</p>
                </div>
                ${this.actionBtn('🗑',`App.deleteInlineQuestion(${q.id},${moduleId})`,'danger')}
            </div>`).join('') : `<p style="color:var(--text-dim);font-size:0.85rem;margin:0">Nenhuma pergunta cadastrada ainda.</p>`;
    },

    async deleteInlineQuestion(questionId, moduleId) {
        if(!confirm('Excluir esta pergunta?')) return;
        const res=await fetch(`/questions/${questionId}`,{method:'DELETE',headers:this.apiHeaders()});
        if(!res.ok){alert(await this._errorDetail(res,'Erro ao excluir.'));return;}
        this._renderInlineQuestionList(moduleId);
    },
});
