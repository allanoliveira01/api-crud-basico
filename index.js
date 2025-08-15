// 1. Importa as ferramentas nescessárias
import express, { request, response } from 'express';
import cors from 'cors';
import sequelize from './config/database.js'; // <-- IMPORTA A CONEXÃO
import Task from './models/Task.js'; // <-- IMPORTA O MODELO TASK

// 2. Inicializar o Express
const app = express();
const PORT = 3333; // A porta onde nosso servidor vai rodar 

// 3. Configurar os Middlewares
app.use(cors()); // Habilita o CORS para que requisições de outras origens sejam aceitas
app.use(express.json()); // Habilita o servidor a entender requisições com o corpo no formato JSON

// TESTAR A CONEXÃO E SINCRONIZAR OS MODELOS.
try {
    await sequelize.authenticate()
    console.log('Conexão com o banco de dados estabelecida com sucesso.');
    sequelize.sync()
        .then(() => {
            console.log('Tabelas criadas com sucesso!');
        })
} catch (error) {
    console.error('Não foi possivel conectar ao banco de dados:', error);
}

// 4. Definir uma rota de teste 
// ROTA PARA CRIAR UMA NOVA TAREFA (CREATE)

app.post('/tasks', async (request, response,) => {

    try {
        const { title, description, completed } = request.body;
        const newTask = await Task.create({ title, description, completed });
        response.status(201).json(newTask);
    } catch (error) {
        console.log(error)
        response.status(400).json({ mensage: 'Erro ao criar a tarefa', error: error.mensage })
    }

})

// ROTA PARA LER TODAS AS TAREFAS (READ)
app.get('/tasks', async (request, response) => {
    try {
        const tasks = await Task.findAll();
        response.status(200).json(tasks);
    } catch (error) {
        response.status(500).json({ mensage: "Error ao bsucar tarefas", error: error.mensage })
    }
})

// ROTA PARA LER UMA TAREFA ESPECÍFICA PELO ID (READ)

app.get('/tasks/:id', async (request, response) => {
    try {
        const { id } = request.params;
        const tasks = await Task.findByPk(id); // findByPk = find by Prumary Key
        if (tasks) {
            response.status(200).json(tasks);

        } else {
            response.status(404).json({ mensage: 'Tarefa não encontrada' });
        }
    } catch (error) {
        response.status(500).json({ mensage: 'Erro ao buscar a tarefa', error: error.mensage })
        console.log(error)
    }
})


app.put('/tasks/:id', async (request, response) => {
    try {
        const { id } = request.params;
        const { title, description, completed } = request.body;
        const task = await Task.findByPk(id);
        if (task) {
            // Atualiza os campos da tarefa com os novos valores
            task.title = title;
            task.description = description;
            task.completed = completed;
            await task.save(); // Salva as alterações no banco de dados.
            response.status(200).json(task);

        } else {
            response.status(404).json({ message: 'Tarefa não encontrada' });
        }
    } catch (error) {
        response.status(400).json({ message: 'Erro ao atualizar a tarefa', error: error.mensage })
    }
})


// ROTA PARA DELETAR UMA TAREFA (DELETE)
app.delete('/tasks/:id', async (request, response) => {
    try {
        const { id } = request.params;
        const task = await Task.findByPk(id);
        if (task) {
            await task.destroy(); // Remove a tarefa do banco de dados
            response.status(204).send(); // 204 No Content - sucesso, sem corpo de resposta
        } else {
            response.status(404).json({ message: 'Tarefa não encontrada' });
        }
    } catch (error) {
        response.status(500).json({ message: 'Erro ao deletar a tarefa', error: error.message });
    }
});


// 5. Iniciar o servidor para ouvir as requisições
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`)
});





