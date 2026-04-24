<script setup>
import { ref } from 'vue';
import * as math from 'mathjs';

// Variables reactivas inicializadas con tu ejercicio del libro
const funcString = ref('25*x^3 - 6*x^2 + 7*x - 88');
const xi = ref(1);
const xiPlus1 = ref(3);
const maxIteraciones = ref(5);

// Estado de los resultados
const resultados = ref([]);
const valorVerdadero = ref(0);
const error = ref('');
const mensajeExito = ref('');

const calcularTaylor = () => {
  // Limpiar estados anteriores
  error.value = '';
  mensajeExito.value = '';
  resultados.value = [];

  try {
    // Aplicamos el límite de 10 iteraciones por seguridad
    const iteracionesReales = Math.min(maxIteraciones.value, 10);
    const h = xiPlus1.value - xi.value;
    
    // 1. Calcular valor verdadero evaluando la función en xi+1
    valorVerdadero.value = math.evaluate(funcString.value, { x: xiPlus1.value });
    
    let aproximacionActual = 0;
    let expresionDerivada = funcString.value;

    // 2. Bucle principal de iteraciones
    for (let i = 0; i <= iteracionesReales; i++) {
      // Evaluar la derivada actual en el punto xi
      let valorEvaluadoEnXi = math.evaluate(expresionDerivada, { x: xi.value });
      
      // Fórmula de Taylor
      let terminoActual = (valorEvaluadoEnXi / math.factorial(i)) * Math.pow(h, i);
      aproximacionActual += terminoActual;
      
      // Calcular el Error Relativo Porcentual Verdadero (Et)
      let et = Math.abs((valorVerdadero.value - aproximacionActual) / valorVerdadero.value) * 100;
      
      // Guardar los datos en el array reactivo para que Vue los renderice en la tabla
      resultados.value.push({
        iteracion: i,
        derivada: expresionDerivada,
        valorEvaluado: Number(valorEvaluadoEnXi.toFixed(6)),
        aproximacion: Number(aproximacionActual.toFixed(6)),
        et: et < 1e-10 ? 0 : Number(et.toFixed(6))
      });

      // 3. Condición de paro (Et = 0)
      if (et === 0 || et < 1e-10) {
        mensajeExito.value = `¡Éxito! Se alcanzó un error de 0% en la iteración ${i}. Ejecución terminada temprano.`;
        break;
      }

      // 4. Preparar la derivada para la siguiente vuelta
      expresionDerivada = math.derivative(expresionDerivada, 'x').toString();
    }
  } catch (err) {
    error.value = 'Error de sintaxis en la función. Asegúrate de usar notación matemática válida (ej. 2*x, x^2).';
    console.error(err);
  }
};
</script>


<template>
	<div class="taylor-container">
    <h2>Estimador de Serie de Taylor</h2>
    
    <div class="control-panel">
      <div class="input-group">
        <label>Función f(x):</label>
        <input v-model="funcString" type="text" placeholder="ej. 25*x^3 - 6*x^2 + 7*x - 88" />
      </div>
      
      <div class="input-group">
        <label>Punto base (xi):</label>
        <input v-model.number="xi" type="number" step="any" />
      </div>
      
      <div class="input-group">
        <label>Punto a predecir (xi+1):</label>
        <input v-model.number="xiPlus1" type="number" step="any" />
      </div>
      
      <div class="input-group">
        <label>Iteraciones máximas (Límite 10):</label>
        <input v-model.number="maxIteraciones" type="number" min="1" max="10" />
      </div>
      
      <button @click="calcularTaylor" class="calc-btn">Calcular Estimación</button>
    </div>

    <div v-if="error" class="error-msg">
      {{ error }}
    </div>
    
    <div v-if="resultados.length > 0" class="results-section">
      <div class="summary">
        <p><strong>Valor Verdadero:</strong> {{ valorVerdadero }}</p>
        <p v-if="mensajeExito" class="success-msg">{{ mensajeExito }}</p>
      </div>

      <table>
        <thead>
          <tr>
            <th>Iteración</th>
            <th>Derivada Actual</th>
            <th>f^(n)(xi)</th>
            <th>Aproximación</th>
            <th>Et (%)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="res in resultados" :key="res.iteracion">
            <td>{{ res.iteracion }}</td>
            <td class="math-font">{{ res.derivada }}</td>
            <td>{{ res.valorEvaluado }}</td>
            <td>{{ res.aproximacion }}</td>
            <td><strong>{{ res.et }}%</strong></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

</template>

<style scoped>

.taylor-container {
  max-width: 900px;
  margin: 0 auto;
  font-family: system-ui, -apple-system, sans-serif;
  color: #333;
}

.control-panel {
  background: whitesmoke;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: flex-end;
}

.input-group {
  display: flex;
  flex-direction: column;
  flex: 1 1 200px;
}

label {
  font-weight: 600;
  margin-bottom: 5px;
  font-size: 0.9em;
}

input {
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1em;
}

.calc-btn {
  background-color: #007bff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  flex: 1 1 100%;
}

.calc-btn:hover {
  background-color: #0056b3;
}

.error-msg {
  background-color: #f8d7da;
  color: #721c24;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.success-msg {
  color: #155724;
  background-color: #d4edda;
  padding: 10px;
  border-radius: 4px;
  font-weight: bold;
}

.summary {
  margin-bottom: 20px;
  font-size: 1.1em;
}

table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

th, td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

th {
  background-color: #f1f3f5;
  font-weight: 600;
}

.math-font {
  font-family: 'Courier New', Courier, monospace;
  background: #f8f9fa;
  padding: 2px 6px;
  border-radius: 4px;
}
</style>