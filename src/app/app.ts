import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Task } from './models/task';
import { TaskService } from './services/task';


@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {

  tasks: Task[] = [];

  newTask = '';

  isLoading = true;

  errorMessage = '';

  private taskSubscription?: Subscription;

  constructor(
    private readonly taskService: TaskService
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  ngOnDestroy(): void {
    this.taskSubscription?.unsubscribe();
  }

  /**
   * Carga las tareas desde Firestore.
   * La información se actualiza en tiempo real.
   */
  private loadTasks(): void {
    this.isLoading = true;

    this.taskSubscription = this.taskService
      .getTasks()
      .subscribe({
        next: (tasks) => {
          this.tasks = tasks;
          this.isLoading = false;
        },

        error: (error) => {
          console.error('Error al cargar las tareas:', error);

          this.errorMessage =
            'No fue posible cargar las tareas.';

          this.isLoading = false;
        }
      });
  }

  /**
   * Agrega una nueva tarea.
   */
  async addTask(): Promise<void> {
    try {
      this.errorMessage = '';

      await this.taskService.addTask(
        this.newTask
      );

      this.newTask = '';

    } catch (error) {
      console.error('Error al agregar la tarea:', error);

      this.errorMessage =
        error instanceof Error
          ? error.message
          : 'No fue posible agregar la tarea.';
    }
  }

  /**
   * Cambia el estado de una tarea.
   */
  async toggleTask(task: Task): Promise<void> {
    try {
      this.errorMessage = '';

      await this.taskService.toggleTask(task);

    } catch (error) {
      console.error('Error al actualizar la tarea:', error);

      this.errorMessage =
        'No fue posible actualizar la tarea.';
    }
  }

  /**
   * Elimina una tarea.
   */
  async deleteTask(task: Task): Promise<void> {
    if (!task.id) {
      return;
    }

    try {
      this.errorMessage = '';

      await this.taskService.deleteTask(task.id);

    } catch (error) {
      console.error('Error al eliminar la tarea:', error);

      this.errorMessage =
        'No fue posible eliminar la tarea.';
    }
  }
}