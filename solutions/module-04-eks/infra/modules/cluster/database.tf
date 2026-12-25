resource "aws_db_subnet_group" "this" {
  name       = local.name
  subnet_ids = module.vpc.private_subnets
}

resource "aws_security_group" "database" {
  name        = "${local.name}-database"
  description = "Postgres, reachable only from the cluster"
  vpc_id      = module.vpc.vpc_id
}

resource "aws_vpc_security_group_ingress_rule" "database_from_cluster" {
  security_group_id            = aws_security_group.database.id
  description                  = "Postgres from cluster nodes and Pods"
  referenced_security_group_id = module.eks.cluster_primary_security_group_id
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
}

resource "aws_db_instance" "this" {
  identifier     = local.name
  engine         = "postgres"
  engine_version = "18"
  instance_class = var.db_instance_class

  allocated_storage = 20
  storage_type      = "gp3"
  storage_encrypted = true

  db_name  = "scores"
  username = "scores"

  # RDS creates the password and keeps it in Secrets Manager. It never appears
  # in Terraform state, a values file, or a Kubernetes Secret.
  manage_master_user_password = true

  db_subnet_group_name   = aws_db_subnet_group.this.name
  vpc_security_group_ids = [aws_security_group.database.id]
  publicly_accessible    = false

  # Course settings: the worker can rebuild this data from the feed, so destroy
  # is allowed to throw it away. A real service would keep a final snapshot.
  skip_final_snapshot     = true
  deletion_protection     = false
  backup_retention_period = 1
}
