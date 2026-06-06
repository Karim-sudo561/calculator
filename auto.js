

    (function(){
        const exprEl = document.getElementById('expr');
        const resultEl = document.getElementById('result');
        const keys = document.getElementById('keys');

        let expression = '';

        function render(){
            exprEl.textContent = expression || '\u00A0';
            resultEl.textContent = computePreview(expression) ?? '0';
        }

        function safeEval(expr){
            if(!expr) return 0;
            // normalize symbols
            expr = expr.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
            // allow only digits, operators, dot and parentheses and spaces
            if(!/^[0-9+\-*/().\s]+$/.test(expr)) throw new Error('Invalid characters');
            // simple safety: no consecutive operators like "**" or "/*" etc (allow unary -)
            if(/[*\/]{2,}|--| \.\.|\.\D|\D\./.test(expr)) {
                // try to still evaluate but fallback on error
            }
            // evaluate
            // eslint-disable-next-line no-new-func
            return Function('"use strict"; return (' + expr + ')')();
        }

        function computePreview(expr){
            try{
                const val = safeEval(expr);
                if(typeof val === 'number' && isFinite(val)){
                    // trim trailing .0
                    return String(Number.isInteger(val)? val : parseFloat(val.toFixed(10)));
                }
                return 'Error';
            }catch(e){
                return '';
            }
        }

        function insert(value){
            if(value === '.') {
                // prevent multiple dots in the current number
                const parts = expression.split(/[\+\-\*\/\(\)\s]/);
                const cur = parts[parts.length-1];
                if(cur.includes('.')) return;
            }
            expression += value;
            render();
        }

        function toggleParen(){
            // simple smart parentheses: if count open > close, close; else open
            const open = (expression.match(/\(/g)||[]).length;
            const close = (expression.match(/\)/g)||[]).length;
            expression += open > close ? ')' : '(';
            render();
        }

        function clearAll(){ expression=''; render(); }
        function backspace(){ expression = expression.slice(0,-1); render(); }

        function equals(){
            try{
                const val = safeEval(expression.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-'));
                expression = String(Number.isFinite(val) ? (Number.isInteger(val) ? val : parseFloat(val.toFixed(10))) : '');
                render();
            }catch(e){
                resultEl.textContent = 'Error';
            }
        }

        keys.addEventListener('click', (e)=>{
            const btn = e.target.closest('button');
            if(!btn) return;
            const v = btn.getAttribute('data-value');
            const a = btn.getAttribute('data-action');
            if(a === 'clear') return clearAll();
            if(a === 'back') return backspace();
            if(a === 'paren') return toggleParen();
            if(a === 'equals') return equals();
            if(v) return insert(v);
        });

        // keyboard support
        window.addEventListener('keydown',(e)=>{
            const key = e.key;
            if(key >= '0' && key <= '9') { insert(key); e.preventDefault(); return; }
            if(key === '.') { insert('.'); e.preventDefault(); return; }
            if(key === 'Enter' || key === '='){ equals(); e.preventDefault(); return; }
            if(key === 'Backspace'){ backspace(); e.preventDefault(); return; }
            if(key === 'Escape'){ clearAll(); e.preventDefault(); return; }
            if(key === '(' || key === ')'){ insert(key); e.preventDefault(); return; }
            if(['+','-','*','/'].includes(key)){
                const map = {'*':'×','/':'÷'};
                insert(map[key] || key);
                e.preventDefault();
                return;
            }
        });

        // initialize
        render();
    })();
  