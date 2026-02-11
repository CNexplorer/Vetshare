import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
import psycopg2

load_dotenv()

app = Flask(__name__)

# Conexão com Supabase usando o psycopg2
DATABASE_URL = os.getenv("DATABASE_URL")

def get_db_connection():
    conn = psycopg2.connect(DATABASE_URL)
    return conn

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/cases', methods=['GET'])
def get_cases():
    """Retorna todos os casos clínicos cadastrados."""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Inclui o novo campo 'success' na busca
        cur.execute('SELECT author, species, symptoms, diagnosis, treatment, success FROM cases ORDER BY created_at DESC;')
        rows = cur.fetchall()
        conn.close()
        
        cases = []
        for row in rows:
            cases.append({
                "author": row[0],
                "species": row[1],
                "symptoms": row[2],
                "diagnosis": row[3],
                "treatment": row[4],
                "success": row[5] # Campo adicionado
            })
        return jsonify(cases), 200
        
    except Exception as e:
        print(f"Erro no GET: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/cases', methods=['POST'])
def create_case():
    """Cria um novo caso clínico."""
    try:
        data = request.get_json()
        
        # Validação
        required_fields = ['author', 'species', 'symptoms', 'diagnosis', 'treatment']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'O campo {field} é obrigatório.'}), 400

        # Define o status (Se não vier do form, usa 'Pendente')
        treatment_success = data.get('success', 'Pendente')

        conn = get_db_connection()
        cur = conn.cursor()
        
        # Inclui o campo success no INSERT
        query = "INSERT INTO cases (author, species, symptoms, diagnosis, treatment, success) VALUES (%s, %s, %s, %s, %s, %s) RETURNING *;"
        values = (data['author'], data['species'], data['symptoms'], data['diagnosis'], data['treatment'], treatment_success)
        
        cur.execute(query, values)
        conn.commit() 
        
        conn.close()
        
        print(f"Caso salvo! Status: {treatment_success}")
        return jsonify(data), 201

    except Exception as e:
        print(f"Erro no POST: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Render define a porta automaticamente. Precisamos pegar essa porta.
    port = int(os.environ.get("PORT", 5000))
    
    # Isso diz para o Flask aceitar conexões de fora (0.0.0.0) e não apenas internamente
    app.run(host='0.0.0.0', port=port)